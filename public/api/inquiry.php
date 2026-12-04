<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $data): void {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function fail(int $status, string $message): void {
    respond($status, ['ok' => false, 'error' => $message]);
}

function savePrivateFile(string $path, string $contents): void {
    $temporary = tempnam(dirname($path), '.write-');
    if ($temporary === false) {
        throw new RuntimeException('Cannot allocate private storage.');
    }
    try {
        if (file_put_contents($temporary, $contents) !== strlen($contents) || !rename($temporary, $path)) {
            throw new RuntimeException('Cannot save private data.');
        }
    } finally {
        if (is_file($temporary)) {
            unlink($temporary);
        }
    }
}

set_exception_handler(static function (Throwable $exception): void {
    error_log('ProGrow enquiry endpoint: ' . get_class($exception) . ' in line ' . $exception->getLine());
    fail(503, 'The enquiry service is temporarily unavailable. Please try again shortly.');
});

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    fail(405, 'Use the enquiry form to submit your details.');
}
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
    fail(415, 'Please submit your details using the website form.');
}
if (isset($_SERVER['HTTP_ORIGIN'])) {
    $origin = parse_url($_SERVER['HTTP_ORIGIN']);
    $authority = ($origin['host'] ?? '') . (isset($origin['port']) ? ':' . $origin['port'] : '');
    if ($authority === '' || strcasecmp($authority, $_SERVER['HTTP_HOST'] ?? '') !== 0) {
        fail(403, 'Please submit your details from the Foundation website.');
    }
}

$raw = file_get_contents('php://input', false, null, 0, 65537);
if ($raw === false || strlen($raw) > 65536) {
    fail(413, 'Please shorten your message and try again.');
}
$input = json_decode($raw, true);
if (!is_array($input) || !is_string($input['requestId'] ?? null) || !preg_match('/^[a-f0-9]{32}$/D', $input['requestId'])) {
    fail(400, 'Your form could not be read. Refresh the page and try again.');
}
if (!empty($input['website'])) {
    fail(422, 'Please check your form details and try again.');
}
$kind = $input['kind'] ?? null;
$requiredByKind = [
    'contact' => ['name', 'email', 'desk', 'subject', 'message'],
    'partnership' => ['name', 'email', 'organisation', 'pillar'],
    'brief' => ['email', 'pillar'],
];
if (!is_string($kind) || !isset($requiredByKind[$kind])) {
    fail(422, 'Choose a valid enquiry form.');
}
$fields = [];
$limits = ['name' => 120, 'email' => 254, 'phone' => 40, 'organisation' => 180, 'desk' => 20, 'subject' => 180, 'pillar' => 200, 'budget' => 120, 'location' => 180, 'message' => 6000];
foreach ($limits as $key => $limit) {
    $value = $input[$key] ?? '';
    if (!is_string($value)) {
        fail(422, 'Check the ' . $key . ' field and try again.');
    }
    $value = trim(str_replace(["\r\n", "\r"], "\n", $value));
    if (preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value) || ($key !== 'message' && strpbrk($value, "\n\t") !== false)) {
        fail(422, 'Check the ' . $key . ' field and try again.');
    }
    if (preg_match_all('/./us', $value) > $limit) {
        fail(422, 'Please shorten the ' . $key . ' field.');
    }
    if ($value !== '') {
        $fields[$key] = $value;
    }
}
foreach ($requiredByKind[$kind] as $key) {
    if (!isset($fields[$key])) {
        fail(422, 'Please complete the ' . $key . ' field.');
    }
}
if (!filter_var($fields['email'], FILTER_VALIDATE_EMAIL)) {
    fail(422, 'Enter a valid email address.');
}
if (isset($fields['phone']) && (!preg_match('/^[0-9+().\-\s]+$/D', $fields['phone']) || strlen(preg_replace('/\D/', '', $fields['phone'])) < 5)) {
    fail(422, 'Enter a phone number including the area or country code, or leave it blank.');
}
$desks = ['general' => 'connect@progrowfoundation.com', 'trustees' => 'trustee@progrowfoundation.com'];
$desk = $kind === 'contact' ? $fields['desk'] : 'general';
if (!isset($desks[$desk])) {
    fail(422, 'Choose a contact team from the list.');
}

// Keep the inbox out of the website. The domain owner can read it through the hosting panel.
umask(0077);
$docroot = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
if ($docroot === false || $docroot === DIRECTORY_SEPARATOR) {
    throw new RuntimeException('A valid document root is required.');
}
$location = getenv('PROGROW_INQUIRY_DIR') ?: dirname($docroot) . '/progrow-inquiries';
$parent = realpath(dirname($location));
if ($parent === false) {
    throw new RuntimeException('Private storage parent is missing.');
}
$resolved = realpath($location) ?: $parent . DIRECTORY_SEPARATOR . basename($location);
if ($resolved === $docroot || strpos($resolved . '/', $docroot . '/') === 0) {
    throw new RuntimeException('Private storage must be outside the document root.');
}
if (!is_dir($resolved) && !mkdir($resolved, 0700) && !is_dir($resolved)) {
    throw new RuntimeException('Private storage is unavailable.');
}

$id = $input['requestId'];
$reference = 'PG-' . strtoupper(substr($id, 0, 12));
$recordPath = $resolved . '/' . $id . '.json';
$lock = fopen($resolved . '/.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX)) {
    throw new RuntimeException('Private inbox is unavailable.');
}
if (is_file($recordPath)) {
    $previous = json_decode((string)file_get_contents($recordPath), true);
    if (!$previous || $previous['kind'] !== $kind || $previous['details'] !== $fields) {
        fail(409, 'These details have changed. Please start a new enquiry.');
    }
    respond(200, ['ok' => true, 'reference' => $reference]);
}

// Limit new records per connection address. Retain only active ten-minute counters.
$window = 600;
$now = time();
$limitPath = $resolved . '/.recent';
$counters = is_file($limitPath) ? json_decode((string)file_get_contents($limitPath), true) : [];
$counters = array_filter($counters ?? [], static fn(array $counter): bool => $now - $counter['start'] < $window);
$source = hash('sha256', $resolved . '|' . ($_SERVER['REMOTE_ADDR'] ?? 'local'));
$counter = $counters[$source] ?? ['start' => $now, 'count' => 0];
if ($counter['count'] >= 12) {
    header('Retry-After: ' . max(1, $window - ($now - $counter['start'])));
    fail(429, 'Several enquiries were just submitted. Please try again in ten minutes.');
}
$counter['count']++;
$counters[$source] = $counter;
savePrivateFile($limitPath, json_encode($counters, JSON_THROW_ON_ERROR));

$record = ['reference' => $reference, 'receivedUtc' => gmdate('c'), 'kind' => $kind, 'recipient' => $desks[$desk], 'details' => $fields];
savePrivateFile($recordPath, json_encode($record, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n");
flock($lock, LOCK_UN);
fclose($lock);

// A notification transport failure cannot discard an enquiry that was already received.
if (getenv('PROGROW_PREVIEW_MODE') !== '1') {
    $lines = ["A new website enquiry was received.", "Reference: $reference", "Form: $kind", ''];
    foreach ($fields as $key => $value) {
        $lines[] = ucfirst($key) . ': ' . $value;
    }
    $headers = ['From' => 'ProGrow Foundation <connect@progrowfoundation.com>', 'Reply-To' => $fields['email'], 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'];
    $message = chunk_split(base64_encode(implode("\n", $lines)));
    try {
        $notified = function_exists('mail') && mail($desks[$desk], 'Website enquiry ' . $reference, $message, $headers);
    } catch (Throwable $exception) {
        $notified = false;
    }
    if (!$notified) {
        error_log('ProGrow: email notification unavailable for saved enquiry ' . $reference);
    }
}
respond(201, ['ok' => true, 'reference' => $reference]);

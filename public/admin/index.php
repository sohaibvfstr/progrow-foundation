<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Cache-Control: no-store, private');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-Robots-Tag: noindex, nofollow');
header("Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");

$https = !empty($_SERVER['HTTPS']) && strtolower($_SERVER['HTTPS']) !== 'off';
$localPreview = PHP_SAPI === 'cli-server' && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
if (!$https && !$localPreview) {
    http_response_code(403);
    exit('Open this dashboard using the HTTPS address for your domain.');
}

set_exception_handler(static function (Throwable $error): void {
    error_log('ProGrow admin: ' . get_class($error) . ' on line ' . $error->getLine());
    http_response_code(503);
    exit('The administrator inbox is temporarily unavailable. Please check the private inbox and PHP session storage.');
});

require_once __DIR__ . '/auth.php';
require_once dirname(__DIR__) . '/api/inbox-directory.php';
$account = require __DIR__ . '/config.php';
$types = ['contact' => 'Contact enquiry', 'partnership' => 'Partnership enquiry', 'brief' => 'Partnership brief'];
$pluralTypes = ['contact' => 'Contact enquiries', 'partnership' => 'Partnership enquiries', 'brief' => 'Partnership briefs'];

function h(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
function goToInbox(): never {
    header('Location: /admin/', true, 303);
    exit;
}
function postValue(string $name): string {
    return is_string($_POST[$name] ?? null) ? $_POST[$name] : '';
}
function readEnquiry(string $path): ?array {
    if (is_link($path) || !is_file($path)) return null;
    $contents = file_get_contents($path);
    if ($contents === false) throw new RuntimeException('Cannot read enquiry.');
    $record = json_decode($contents, true);
    if (!is_array($record) || !is_array($record['details'] ?? null)) return null;
    foreach (['kind', 'reference', 'receivedUtc', 'recipient'] as $key) {
        if (!is_string($record[$key] ?? null)) return null;
    }
    return $record;
}
function receivedDate(string $value): string {
    $time = strtotime($value);
    return $time === false ? 'Date unavailable' : date('j M Y, g:i a', $time) . ' IST';
}

date_default_timezone_set('Asia/Kolkata');
startAdminSession();
$signedIn = adminSignedIn($account);
$error = '';
$csrf = $_SESSION['csrf'];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!hash_equals($csrf, postValue('csrf'))) {
        http_response_code(403);
        $error = 'Your form expired. Please try again.';
    } elseif (postValue('action') === 'login' && !$signedIn) {
        $directory = inquiryDirectory();
        if (!updateAdminAttempts($directory)) {
            http_response_code(429);
            $error = 'Too many sign-in attempts. Please try again in ten minutes.';
        } else {
            $password = postValue('password');
            $passwordOK = strlen($password) <= 512 && !str_contains($password, "\0") && password_verify($password, $account['hash']);
            if ($passwordOK && hash_equals($account['username'], postValue('username'))) {
                updateAdminAttempts($directory, true);
                if (!session_regenerate_id(true)) throw new RuntimeException('Cannot renew session.');
                $_SESSION = ['credential' => hash('sha256', $account['hash']), 'lastSeen' => time(),
                    'started' => time(), 'csrf' => bin2hex(random_bytes(32))];
                goToInbox();
            }
            http_response_code(401);
            $error = 'The username or password is incorrect.';
        }
    } elseif ($signedIn && postValue('action') === 'logout') {
        clearAdminSession();
        goToInbox();
    } elseif ($signedIn && postValue('action') === 'filter') {
        $_SESSION['query'] = isset($_POST['clear']) ? '' : trim(substr(postValue('q'), 0, 200));
        $kind = postValue('kind');
        $_SESSION['kind'] = !isset($_POST['clear']) && isset($types[$kind]) ? $kind : '';
        goToInbox();
    }
} elseif (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
    header('Allow: GET, HEAD, POST');
    http_response_code(405);
    exit;
}

$query = $_SESSION['query'] ?? '';
$kindFilter = $_SESSION['kind'] ?? '';
session_write_close();
$detail = null;
$detailRequested = isset($_GET['id']);
$hasUnreadable = false;
$counts = array_fill_keys(array_keys($types), 0);
$rows = [];
if ($signedIn) {
    $inbox = inquiryDirectory();
    if ($detailRequested) {
        $id = $_GET['id'];
        if (is_string($id) && preg_match('/^[a-f0-9]{32}$/D', $id)) $detail = readEnquiry($inbox . '/' . $id . '.json');
        if (!$detail) http_response_code(404);
    } else {
        foreach (new DirectoryIterator($inbox) as $file) {
            if (!preg_match('/^([a-f0-9]{32})\.json$/D', $file->getFilename(), $match)) continue;
            $record = readEnquiry($file->getPathname());
            if (!$record || !isset($types[$record['kind']])) { $hasUnreadable = true; continue; }
            $counts[$record['kind']]++;
            if ($kindFilter !== '' && $record['kind'] !== $kindFilter) continue;
            $fields = $record['details'];
            $sender = $fields['name'] ?? $fields['email'] ?? 'Sender';
            $subject = $fields['subject'] ?? $fields['pillar'] ?? $types[$record['kind']];
            $searchable = implode(' ', [$record['reference'], $sender, $subject, $fields['email'] ?? '', $fields['organisation'] ?? '']);
            if ($query !== '' && stripos($searchable, $query) === false) continue;
            $rows[] = ['id' => $match[1], 'reference' => $record['reference'], 'received' => $record['receivedUtc'],
                'kind' => $record['kind'], 'sender' => $sender, 'organisation' => $fields['organisation'] ?? '', 'subject' => $subject];
        }
        usort($rows, static fn(array $a, array $b): int => strcmp($b['received'], $a['received']) ?: strcmp($b['id'], $a['id']));
        $resultCount = count($rows);
        $pages = max(1, (int)ceil($resultCount / 20));
        $page = min($pages, max(1, filter_input(INPUT_GET, 'page', FILTER_VALIDATE_INT) ?: 1));
        $rows = array_slice($rows, ($page - 1) * 20, 20);
    }
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title><?= $signedIn ? 'Enquiry inbox' : 'Administrator sign-in' ?> | ProGrow Foundation</title>
  <link rel="icon" href="/assets/progrow-favicon.png"><link rel="stylesheet" href="/admin/dashboard.css">
</head>
<body>
<header class="masthead">
  <a class="brand" href="/" aria-label="ProGrow Foundation home"><img src="/assets/progrow-logo.webp" alt="ProGrow Foundation" width="874" height="368"></a>
  <span class="admin-badge">Administration</span>
  <?php if ($signedIn): ?><form method="post" action="/admin/" class="signout"><input type="hidden" name="csrf" value="<?= h($csrf) ?>"><button type="submit" name="action" value="logout">Sign out</button></form><?php endif; ?>
</header>
<main class="admin-shell">
<?php if (!$signedIn): ?>
  <div class="signin"><section class="signin-card">
    <p class="eyebrow">Foundation team</p>
    <h1>Sign in</h1><p>Access the Foundation’s enquiry inbox.</p>
    <?php if ($error): ?><p class="error" role="alert"><?= h($error) ?></p><?php endif; ?>
    <form method="post" action="/admin/">
      <input type="hidden" name="csrf" value="<?= h($csrf) ?>">
      <label>Username<input name="username" autocomplete="username" maxlength="120" required autocapitalize="none" spellcheck="false"></label>
      <label>Password<input type="password" name="password" autocomplete="current-password" maxlength="512" required></label>
      <button type="submit" name="action" value="login" class="primary">Sign in</button>
    </form>
  </section></div>
<?php else: ?>
  <?php if ($error): ?><p class="error" role="alert"><?= h($error) ?></p><?php endif; ?>
  <?php if ($detailRequested): ?>
    <a href="/admin/" class="back">← Back to inbox</a>
    <?php if ($detail): $fields = $detail['details']; ?>
      <article class="detail">
        <p class="eyebrow"><?= h($types[$detail['kind']] ?? 'Enquiry') ?></p>
        <h1><?= h($fields['subject'] ?? $fields['pillar'] ?? 'Enquiry details') ?></h1>
        <p class="ref"><?= h($detail['reference']) ?></p>
        <dl class="details-grid">
          <div><dt>Received</dt><dd><?= h(receivedDate($detail['receivedUtc'])) ?></dd></div>
          <?php foreach (['name'=>'Name', 'email'=>'Email address', 'phone'=>'Phone number', 'organisation'=>'Organisation', 'pillar'=>'Area of interest', 'budget'=>'Indicative budget', 'location'=>'Preferred location'] as $key => $label): ?>
            <?php if (isset($fields[$key])): ?><div><dt><?= h($label) ?></dt><dd><?= h($fields[$key]) ?></dd></div><?php endif; ?>
          <?php endforeach; ?>
          <div><dt>Sent to</dt><dd><?= h($detail['recipient']) ?></dd></div>
        </dl>
        <?php if (!empty($fields['message'])): ?><h2>Message</h2><p class="message"><?= h($fields['message']) ?></p><?php endif; ?>
      </article>
    <?php else: ?><section class="detail"><h1>Enquiry unavailable</h1><p>This reference could not be found in the inbox.</p></section><?php endif; ?>
  <?php else: ?>
    <div class="intro"><p class="eyebrow">Foundation team</p><h1>Enquiry inbox</h1><p>Review messages and partnership requests received through the website.</p></div>
    <section class="stats" aria-label="Enquiry totals">
      <div class="stat"><span>All enquiries</span><strong><?= array_sum($counts) ?></strong></div>
      <?php foreach ($pluralTypes as $key=>$label): ?><div class="stat"><span><?= h($label) ?></span><strong><?= $counts[$key] ?></strong></div><?php endforeach; ?>
    </section>
    <?php if ($hasUnreadable): ?><p class="notice">An enquiry record could not be read. Check the private inbox folder.</p><?php endif; ?>
    <form class="filters" method="post" action="/admin/">
      <input type="hidden" name="action" value="filter"><input type="hidden" name="csrf" value="<?= h($csrf) ?>">
      <label>Search enquiries<input name="q" type="search" placeholder="Name, email, organisation or reference" maxlength="200" value="<?= h($query) ?>"></label>
      <label>Enquiry type<select name="kind"><option value="">All types</option><?php foreach ($types as $key=>$label): ?><option value="<?= h($key) ?>" <?= $kindFilter === $key ? 'selected' : '' ?>><?= h($label) ?></option><?php endforeach; ?></select></label>
      <button class="primary" type="submit">Apply filters</button>
      <?php if ($query !== '' || $kindFilter !== ''): ?><button class="secondary" type="submit" name="clear" value="1">Clear filters</button><?php endif; ?>
    </form>
    <div class="toolbar"><h2><?= $query !== '' || $kindFilter !== '' ? 'Filtered enquiries' : 'Latest enquiries' ?></h2><p><?= $resultCount ?> <?= $resultCount === 1 ? 'request' : 'requests' ?></p></div>
    <div class="table-wrap">
    <?php if ($rows): ?>
      <table class="request-table"><caption class="sr-only">Enquiries, newest first</caption>
        <thead><tr><th scope="col">Received</th><th scope="col">From</th><th scope="col">Subject</th><th scope="col">Type</th></tr></thead>
        <tbody><?php foreach ($rows as $row): ?><tr>
          <td data-label="Received"><time datetime="<?= h($row['received']) ?>"><?= h(receivedDate($row['received'])) ?></time></td>
          <td data-label="From"><span><?= h($row['sender']) ?></span><?php if ($row['organisation']): ?><small><?= h($row['organisation']) ?></small><?php endif; ?></td>
          <td data-label="Subject"><a href="/admin/?id=<?= h($row['id']) ?>"><?= h($row['subject']) ?></a><small class="ref"><?= h($row['reference']) ?></small></td>
          <td data-label="Type"><span class="kind"><?= h($types[$row['kind']]) ?></span></td>
        </tr><?php endforeach; ?></tbody>
      </table>
    <?php else: ?><p class="empty"><?= array_sum($counts) === 0 ? 'Your inbox is empty. New website enquiries will appear here.' : 'No enquiries match these filters.' ?></p><?php endif; ?>
    </div>
    <?php if ($pages > 1): ?><nav class="pagination" aria-label="Enquiry pages">
      <?php if ($page > 1): ?><a href="/admin/?page=<?= $page - 1 ?>">Previous</a><?php endif; ?><span>Page <?= $page ?> of <?= $pages ?></span>
      <?php if ($page < $pages): ?><a href="/admin/?page=<?= $page + 1 ?>">Next</a><?php endif; ?>
    </nav><?php endif; ?>
  <?php endif; ?>
<?php endif; ?>
</main>
</body>
</html>

<?php
declare(strict_types=1);

function startAdminSession(): void {
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    session_name('progrow_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/admin/',
        'secure' => isset($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off',
        'httponly' => true,
        'samesite' => 'Strict'
    ]);
    if (!session_start()) {
        throw new RuntimeException('Session storage unavailable.');
    }
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function clearAdminSession(): void {
    $_SESSION = [];
    $cookie = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires' => time() - 3600, 'path' => $cookie['path'], 'secure' => $cookie['secure'],
        'httponly' => true, 'samesite' => 'Strict'
    ]);
    session_destroy();
}

function adminSignedIn(array $account): bool {
    if (!isset($_SESSION['credential'])) {
        return false;
    }
    if (!hash_equals(hash('sha256', $account['hash']), $_SESSION['credential'])
        || time() - $_SESSION['lastSeen'] > 1800 || time() - $_SESSION['started'] > 28800) {
        clearAdminSession();
        header('Location: /admin/', true, 303);
        exit;
    }
    $_SESSION['lastSeen'] = time();
    return true;
}

// Reserve each attempt under a short lock; password verification runs outside it.
function updateAdminAttempts(string $directory, bool $reset = false): bool {
    $handle = fopen($directory . '/.admin-attempts', 'c+');
    if (!$handle || !flock($handle, LOCK_EX)) {
        throw new RuntimeException('Sign-in temporarily unavailable.');
    }
    try {
        $raw = stream_get_contents($handle);
        $attempts = $raw === '' ? [] : json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
        $now = time();
        $attempts = array_filter($attempts, static fn(array $entry): bool => $entry['until'] > $now);
        $key = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'local');
        $entry = $attempts[$key] ?? ['count' => 0, 'until' => $now + 600];
        if ($reset) {
            unset($attempts[$key]);
        } else {
            if ($entry['count'] >= 8) {
                header('Retry-After: ' . ($entry['until'] - $now));
                return false;
            }
            $entry['count']++;
            $attempts[$key] = $entry;
        }
        $json = json_encode($attempts, JSON_THROW_ON_ERROR);
        rewind($handle);
        if (!ftruncate($handle, 0) || fwrite($handle, $json) !== strlen($json) || !fflush($handle)) {
            throw new RuntimeException('Could not update sign-in counter.');
        }
        return true;
    } finally {
        fclose($handle);
    }
}

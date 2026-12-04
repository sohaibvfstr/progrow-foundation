<?php
// Router for PHP's local development server. The upload uses the hosting server's native PHP handler.
declare(strict_types=1);

$root = realpath($_SERVER['DOCUMENT_ROOT']);
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/');
if ($path === '/admin') {
    header('Location: /admin/', true, 308);
    return;
}
if (in_array($path, ['/api/inquiry.php', '/admin/', '/admin/index.php'], true)) {
    putenv('PROGROW_PREVIEW_MODE=1');
    if (!getenv('PROGROW_INQUIRY_DIR')) {
        putenv('PROGROW_INQUIRY_DIR=' . sys_get_temp_dir() . '/progrow-preview-' . substr(hash('sha256', $root), 0, 12));
    }
    require $root . ($path === '/api/inquiry.php' ? '/api/inquiry.php' : '/admin/index.php');
    return;
}
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true) || strpos($path, "\0") !== false || preg_match('~(?:^|/)\.~', $path)) {
    http_response_code(404);
    return;
}
$file = realpath($root . $path);
if ($file && is_file($file) && strpos($file, $root . DIRECTORY_SEPARATOR) === 0 && preg_match('/\.(?:html|js|css|png|svg|jpe?g|webp|gif|ico|woff2?|ttf|txt|json)$/iD', $file)) {
    return false;
}
if (pathinfo($path, PATHINFO_EXTENSION) !== '' || strpos($path, '/api/') === 0 || strpos($path, '/admin/') === 0 || !is_file($root . '/index.html')) {
    http_response_code(404);
    return;
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
readfile($root . '/index.html');

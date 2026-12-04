<?php
declare(strict_types=1);

function inquiryDirectory(): string {
    umask(0077);
    $docroot = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
    if (empty($_SERVER['DOCUMENT_ROOT']) || $docroot === false || $docroot === DIRECTORY_SEPARATOR) {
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
    return $resolved;
}

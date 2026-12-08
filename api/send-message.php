<?php
declare(strict_types=1);

use Dotenv\Dotenv;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\PHPMailer;

require dirname(__DIR__) . '/vendor/autoload.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respondJson(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respondJson(405, ['message' => 'Only POST requests are accepted.']);
}

$rawBody = file_get_contents('php://input');
if ($rawBody === false) {
    respondJson(400, ['message' => 'The request could not be read.']);
}
if (strlen($rawBody) > 16384) {
    respondJson(413, ['message' => 'The message is too large.']);
}

try {
    $data = json_decode($rawBody, true, 512, JSON_THROW_ON_ERROR);
} catch (JsonException) {
    respondJson(400, ['message' => 'The request must contain valid JSON.']);
}
if (!is_array($data)) {
    respondJson(400, ['message' => 'The request must contain a message.']);
}

$name = is_string($data['name'] ?? null) ? trim($data['name']) : '';
$email = is_string($data['email'] ?? null) ? trim($data['email']) : '';
$message = is_string($data['message'] ?? null) ? trim($data['message']) : '';

if (
    $name === ''
    || strlen($name) > 120
    || preg_match('/[\r\n]/', $name) === 1
    || filter_var($email, FILTER_VALIDATE_EMAIL) === false
    || strlen($email) > 254
    || $message === ''
    || strlen($message) > 5000
) {
    respondJson(422, ['message' => 'Please provide a valid name, email, and message.']);
}

Dotenv::createImmutable(dirname(__DIR__))->safeLoad();

$mailTo = trim((string) ($_ENV['MAIL_TO'] ?? ''));
$smtpHost = trim((string) ($_ENV['SMTP_HOST'] ?? ''));
$smtpPort = filter_var(
    $_ENV['SMTP_PORT'] ?? null,
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1, 'max_range' => 65535]],
);
$smtpUsername = trim((string) ($_ENV['SMTP_USERNAME'] ?? ''));
$smtpPassword = (string) ($_ENV['SMTP_PASSWORD'] ?? '');

if (
    filter_var($mailTo, FILTER_VALIDATE_EMAIL) === false
    || $smtpHost === ''
    || $smtpPort === false
    || filter_var($smtpUsername, FILTER_VALIDATE_EMAIL) === false
    || $smtpPassword === ''
) {
    error_log('Contact form email settings are missing or invalid.');
    respondJson(503, ['message' => 'Email delivery is not configured yet. Please try again later.']);
}

$remoteAddress = $_SERVER['REMOTE_ADDR'] ?? '';
if ($remoteAddress !== '') {
    $rateLimitPath = sys_get_temp_dir()
        . DIRECTORY_SEPARATOR
        . 'portfolio-contact-'
        . hash('sha256', $remoteAddress);
    $rateLimitFile = fopen($rateLimitPath, 'c+');

    if ($rateLimitFile === false || !flock($rateLimitFile, LOCK_EX)) {
        if (is_resource($rateLimitFile)) {
            fclose($rateLimitFile);
        }
        error_log('Contact form rate limit could not be checked.');
        respondJson(503, ['message' => 'Email delivery is temporarily unavailable.']);
    }

    $lastRequestAt = (int) stream_get_contents($rateLimitFile);
    $now = time();
    if ($lastRequestAt > 0 && $now - $lastRequestAt < 15) {
        flock($rateLimitFile, LOCK_UN);
        fclose($rateLimitFile);
        respondJson(429, ['message' => 'Please wait a few seconds before sending another message.']);
    }

    rewind($rateLimitFile);
    ftruncate($rateLimitFile, 0);
    fwrite($rateLimitFile, (string) $now);
    fflush($rateLimitFile);
    flock($rateLimitFile, LOCK_UN);
    fclose($rateLimitFile);
}

try {
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = $smtpHost;
    $mail->SMTPAuth = true;
    $mail->Username = $smtpUsername;
    $mail->Password = $smtpPassword;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = $smtpPort;
    $mail->CharSet = PHPMailer::CHARSET_UTF8;
    $mail->setFrom($smtpUsername, 'Portfolio contact form');
    $mail->addAddress($mailTo);
    $mail->addReplyTo($email, $name);
    $mail->Subject = 'New portfolio contact form message';
    $mail->Body = "Name: {$name}\r\nEmail: {$email}\r\n\r\nMessage:\r\n{$message}";
    $mail->send();
} catch (Exception $exception) {
    error_log('Contact form email delivery failed: ' . $exception->getMessage());
    respondJson(502, ['message' => 'Email delivery failed. Please try again later.']);
}

respondJson(200, ['message' => 'Your message was sent successfully.']);

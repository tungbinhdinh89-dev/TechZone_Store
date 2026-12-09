<?php

declare(strict_types=1);

use App\Core\Response;

ini_set('display_errors', '0');
ini_set('log_errors', '1');
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
try {
    require dirname(__DIR__) . '/bootstrap.php';
    if (PHP_VERSION_ID < 80300 || PHP_VERSION_ID >= 80400) {
        throw new RuntimeException('PHP 8.3 is required.');
    }
    $router = require dirname(__DIR__) . '/routes/web.php';
    $response = $router->dispatch($_SERVER['REQUEST_METHOD'], $path);
} catch (\App\Core\ApiException $error) {
    if(preg_match('~^/(?:api/)?admin(?:/|$)~',$path)){
        $status=(int)$error->status;
        $heading=match($status){
            401=>'Vui lòng đăng nhập quản trị',
            403=>'Bạn không có quyền truy cập',
            404=>'Không tìm thấy trang quản trị',
            default=>'Không thể truy cập trang quản trị',
        };
        $detail=$status===403
            ?'Tài khoản của bạn không có quyền truy cập khu vực quản trị TechZone.'
            :$error->getMessage();
        $safeHeading=htmlspecialchars($heading,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $safeMessage=htmlspecialchars($detail,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $html='<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'.$status.' · '.$safeHeading.' | TechZone</title>'
            .'<style>'
            .'*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#f4f6fa;color:#111b30;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;-webkit-font-smoothing:antialiased}'
            .'.card{width:min(480px,100%);background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:40px 32px;text-align:center;box-shadow:0 12px 32px rgba(17,27,48,.06)}'
            .'.brand{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:18px;color:#2455d9;text-decoration:none;margin-bottom:24px}'
            .'.code{display:inline-flex;align-items:center;justify-content:center;padding:6px 14px;border-radius:999px;background:#fef2f2;color:#dc2626;border:1px solid #fecaca;font-size:13px;font-weight:700;letter-spacing:.06em;margin-bottom:16px}'
            .'h1{margin:0 0 12px;font-size:24px;line-height:1.3;color:#111b30;letter-spacing:-.02em}'
            .'p{margin:0 0 28px;font-size:15px;line-height:1.6;color:#475467}'
            .'.actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}'
            .'.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 20px;border-radius:10px;font-size:14px;font-weight:600;text-decoration:none;transition:background .15s,border-color .15s}'
            .'.btn-primary{background:#2455d9;color:#fff;border:1px solid #2455d9}.btn-primary:hover{background:#1948c7}'
            .'.btn-secondary{background:#fff;color:#111b30;border:1px solid #d0d5dd}.btn-secondary:hover{background:#f4f6fa;border-color:#98a2b3}'
            .'</style></head><body><main class="card">'
            .'<a class="brand" href="/">⚡ TechZone</a>'
            .'<div><span class="code">'.$status.'</span></div>'
            .'<h1>'.$safeHeading.'</h1>'
            .'<p>'.$safeMessage.'</p>'
            .'<div class="actions">'
            .'<a class="btn btn-primary" href="/">Quay về trang chủ</a>'
            .'<a class="btn btn-secondary" href="/login">Đăng nhập bằng tài khoản khác</a>'
            .'</div></main></body></html>';
        (new Response($html,$status,['Content-Type'=>'text/html; charset=utf-8','Cache-Control'=>'no-store','X-Robots-Tag'=>'noindex,nofollow']))->send();
        return;
    }
    Response::json(null, $error->status, $error->getMessage(), $error->errors ?: (in_array($error->status,[422,409],true)?['_form'=>$error->getMessage()]:[]), $error->errorCode)->send();
    return;
} catch (Throwable $error) {
    // Log only the exception type: PDO messages can contain database credentials/SQL.
    error_log('Request failed: ' . get_class($error));
    http_response_code(503);
    header('Content-Type: ' . (str_starts_with($path, '/api/') ? 'application/json' : 'text/html') . '; charset=utf-8');
    header('Cache-Control: no-store');
    echo str_starts_with($path, '/api/')
        ? json_encode(['success' => false, 'data' => null, 'message' => 'Dịch vụ tạm thời chưa sẵn sàng.', 'errors' => []])
        : '<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Dịch vụ tạm thời chưa sẵn sàng</title></head><body><main><h1>Dịch vụ tạm thời chưa sẵn sàng</h1><p>Vui lòng thử lại sau.</p></main></body></html>';
    return;
}
$response->send();

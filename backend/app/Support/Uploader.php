<?php
declare(strict_types=1);
namespace App\Support;
use App\Core\ApiException;
final class Uploader
{
    public static function avatar(array $file): string
    {
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK
            || !is_string($file['tmp_name'] ?? null) || !is_uploaded_file($file['tmp_name'])) {
            throw new ApiException('Không thể tải ảnh. Chỉ nhận ảnh tối đa 5 MB.');
        }
        $size = filesize($file['tmp_name']);
        if ($size < 1 || $size > 5 * 1024 * 1024) throw new ApiException('Ảnh phải từ 1 byte đến 5 MB.');
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        $extension = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'][$mime] ?? null;
        $suffix = is_string($file['name'] ?? null) ? strtolower(pathinfo($file['name'],PATHINFO_EXTENSION)) : '';
        if (!in_array($suffix,match ($extension) { 'jpg'=>['jpg','jpeg'], 'png'=>['png'], 'webp'=>['webp'], default=>[] },true)) {
            throw new ApiException('Đuôi file không khớp định dạng ảnh.');
        }
        $dimensions = @getimagesize($file['tmp_name']);
        if (!$extension || !$dimensions || $dimensions['mime'] !== $mime) throw new ApiException('Chỉ nhận ảnh JPG, PNG hoặc WebP hợp lệ.');
        if ($dimensions[0] > 2048 || $dimensions[1] > 2048) throw new ApiException('Ảnh đại diện tối đa 2048 × 2048 pixel.');
        if (!extension_loaded('gd')) throw new ApiException('Máy chủ chưa sẵn sàng xử lý ảnh đại diện.',503);
        $image = @imagecreatefromstring(file_get_contents($file['tmp_name']));
        if ($image === false) throw new ApiException('Ảnh bị hỏng hoặc không giải mã được.');
        $path = '/uploads/avatars/' . bin2hex(random_bytes(16)) . '.' . $extension;
        $directory = dirname(__DIR__,2) . '/public/uploads/avatars';
        try {
            if (!is_dir($directory) && !mkdir($directory,0755,true) && !is_dir($directory)) throw new \RuntimeException('Avatar storage unavailable.');
            imagesavealpha($image,true);
            // Re-encode decoded pixels; do not retain metadata or appended script payloads.
            $saved = match ($extension) {
                'jpg' => @imagejpeg($image,dirname(__DIR__,2).'/public'.$path,90),
                'png' => @imagepng($image,dirname(__DIR__,2).'/public'.$path),
                'webp' => @imagewebp($image,dirname(__DIR__,2).'/public'.$path,85),
            };
            $absolute = dirname(__DIR__,2).'/public'.$path;
            if (!$saved || !is_file($absolute) || filesize($absolute) < 1) throw new \RuntimeException('Avatar write failed.');
        } catch (\Throwable $error) {
            self::deleteAvatar($path);
            throw new ApiException('Không thể lưu ảnh đại diện. Vui lòng thử lại.',503);
        } finally { imagedestroy($image); }
        return $path;
    }

    public static function deleteAvatar(?string $path): void
    {
        if (!$path || !preg_match('~^/uploads/avatars/[a-f0-9]{32}\.(jpg|png|webp)$~D',$path)) return;
        $directory = realpath(dirname(__DIR__,2).'/public/uploads/avatars');
        $file = realpath(dirname(__DIR__,2).'/public'.$path);
        if ($directory && $file && dirname($file) === $directory && is_file($file) && !@unlink($file)) {
            error_log('Avatar cleanup failed.');
        }
    }

    public static function image(array $file):array
    {
        if(($file['error']??UPLOAD_ERR_NO_FILE)!==UPLOAD_ERR_OK||!is_string($file['tmp_name']??null)||!is_string($file['name']??null)||!is_uploaded_file($file['tmp_name']))throw new ApiException('Không thể tải ảnh. Giới hạn 5 MB.');
        $file['size']=filesize($file['tmp_name']);
        if($file['size']<1||$file['size']>5*1024*1024)throw new ApiException('Ảnh phải nhỏ hơn hoặc bằng 5 MB.');
        $mime=(new \finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        $extension=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'][$mime]??null;
        $dimensions=@getimagesize($file['tmp_name']);
        if(!$extension||!$dimensions||$dimensions[0]*$dimensions[1]>40000000)throw new ApiException('Chỉ nhận ảnh JPG, PNG hoặc WebP hợp lệ.');
        $directory=dirname(__DIR__,2).'/public/uploads/site';
        if(!is_dir($directory))mkdir($directory,0755,true);
        $name=bin2hex(random_bytes(16)).'.'.$extension;
        if(!move_uploaded_file($file['tmp_name'],$directory.'/'.$name))throw new ApiException('Không thể lưu ảnh.',503);
        return ['path'=>'/uploads/site/'.$name,'mime'=>$mime,'size'=>(int)$file['size']];
    }
}

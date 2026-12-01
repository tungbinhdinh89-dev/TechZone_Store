<?php
declare(strict_types=1);
namespace App\Modules\Site\Services;
use App\Core\ApiException;
use App\Support\Input;

final class PresentationFields
{
    public const LIMITS=['brand-name'=>100,'brand-logo'=>255,'setting-phone'=>30,'setting-email'=>254,'setting-address'=>2000,'setting-hours'=>200,'home-intro'=>500,'hero-eyebrow'=>100,'hero-title'=>200,'hero-description'=>1000,'hero-image'=>255,'hero-cta-label'=>100,'hero-cta-url'=>500,'about-title'=>200,'about-intro'=>1000,'about-image'=>255,
        'promo-gpu-enabled'=>1,'promo-gpu-title'=>200,'promo-gpu-description'=>200,'promo-gpu-image'=>255,'promo-gpu-image-alt'=>200,'promo-gpu-cta-label'=>100,'promo-gpu-cta-url'=>500,
        'promo-monitor-enabled'=>1,'promo-monitor-title'=>200,'promo-monitor-description'=>200,'promo-monitor-image'=>255,'promo-monitor-image-alt'=>200,'promo-monitor-cta-label'=>100,'promo-monitor-cta-url'=>500,
        'build-banner-enabled'=>1,'build-banner-eyebrow'=>100,'build-banner-title'=>200,'build-banner-description'=>1000,'build-banner-cta-label'=>100,'build-banner-cta-url'=>500,
        'about-value-1-enabled'=>1,'about-value-1-title'=>200,'about-value-1-description'=>1000,
        'about-value-2-enabled'=>1,'about-value-2-title'=>200,'about-value-2-description'=>1000,
        'about-value-3-enabled'=>1,'about-value-3-title'=>200,'about-value-3-description'=>1000];
    public static function validate(string $key,mixed $value):string
    {
        if(!isset(self::LIMITS[$key])||!is_string($value))throw new ApiException('Trường cấu hình không hợp lệ: '.$key);
        $value=Input::text([$key=>$value],$key,self::LIMITS[$key]);
        if(str_contains($value,'<')||str_contains($value,'>'))throw new ApiException('Chỉ nhập văn bản, không nhập HTML/script: '.$key);
        if(str_ends_with($key,'-enabled')&&!in_array($value,['0','1'],true))throw new ApiException('Chọn Hiện hoặc Ẩn cho nội dung.',422,[$key=>'Chỉ nhận 0 hoặc 1.']);
        if(in_array($key,['brand-logo','hero-image','about-image','promo-gpu-image','promo-monitor-image'],true)){
            Input::image($value);
            if($value!==''){
                $root=realpath(dirname(__DIR__,4).'/public');$file=realpath($root.$value);
                if(!$file||!str_starts_with($file,$root.DIRECTORY_SEPARATOR)||!is_file($file)||(!@getimagesize($file)&&!str_ends_with($value,'.svg')))throw new ApiException('Ảnh trên máy chủ không tồn tại hoặc không hợp lệ.');
            }
        }
        if($key==='setting-email'&&$value!==''&&!filter_var($value,FILTER_VALIDATE_EMAIL))throw new ApiException('Email liên hệ không hợp lệ.');
        if($key==='setting-phone'&&$value!==''&&!preg_match('/^\+?[0-9][0-9 ()-]{5,29}$/D',$value))throw new ApiException('Hotline không hợp lệ.');
        if(str_ends_with($key,'-cta-url')&&$value!==''&&!preg_match('~^/(?:products(?:\?[a-zA-Z0-9_=%&+.-]+)?|product/[1-9][0-9]*|about|services|pricing|contact|faq|news(?:/[1-9][0-9]*)?)$~D',$value))throw new ApiException('CTA chỉ nhận đường dẫn nội bộ được hỗ trợ.');
        return $value;
    }
}

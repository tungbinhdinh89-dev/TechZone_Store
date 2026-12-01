<?php
declare(strict_types=1);
namespace App\Modules\Site\Services;

final readonly class SeoService
{
    private string $origin;
    public function __construct(?string $origin=null)
    {
        $origin=rtrim($origin??(getenv('APP_URL')?:'http://localhost:8000'),'/');
        $parts=parse_url($origin);
        if(!$parts||!in_array($parts['scheme']??'',['http','https'],true)||empty($parts['host'])||isset($parts['user'])||isset($parts['pass'])||isset($parts['query'])||isset($parts['fragment'])||!empty($parts['path'])||preg_match('/[\r\n]/',$origin))throw new \RuntimeException('APP_URL must be a trusted HTTP(S) origin.');
        $this->origin=$origin;
    }
    public function url(string $path):string
    {
        if(!str_starts_with($path,'/')||str_starts_with($path,'//')||preg_match('/[\r\n#]/',$path))throw new \InvalidArgumentException('Invalid public path.');
        return $this->origin.$path;
    }
    public static function text(string $value,int $limit=320):string{return mb_substr(trim(preg_replace('/\s+/u',' ',strip_tags($value))),0,$limit);}
    public function metadata(string $title,string $description,string $path,bool $index=true,string $keywords='',int $status=200):array
    {
        return ['title'=>self::text($title,200),'description'=>self::text($description),'canonical'=>$status>=400?null:$this->url($path),'robots'=>$index&&$status===200?'index,follow':'noindex,follow','keywords'=>$keywords,'status'=>$status];
    }
}

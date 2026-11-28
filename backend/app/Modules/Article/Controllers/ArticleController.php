<?php
declare(strict_types=1);
namespace App\Modules\Article\Controllers;
use App\Core\Response;
use App\Core\View;
use App\Modules\Article\Services\ArticleService;
use App\Support\Input;

final readonly class ArticleController
{
    public function __construct(private ArticleService $articles, private View $view, private ?\App\Modules\Site\Services\SiteService $site=null) {}
    public function show(string $id): Response
    {
        $article=$this->articles->get(Input::id($id));
        $title=$article['seoTitle'] ?: $article['title'];
        $description=$article['metaDescription'] ?: mb_substr($article['summary'] ?: preg_replace('/\s+/u',' ',strip_tags($article['body'])),0,320);
        $content=$this->view->render('public/article',['article'=>$article]);
        return new Response($this->view->render('layouts/public',['title'=>$title,'description'=>$description,'keywords'=>$article['keywords'],'content'=>$content,'presentation'=>$this->site?->presentation()??[]]));
    }
}

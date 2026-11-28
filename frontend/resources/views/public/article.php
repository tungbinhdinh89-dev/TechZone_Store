<?php use App\Core\View; ?>
<article>
    <h1><?= View::escape($article['title']) ?></h1>
    <?php if ($article['summary'] !== ''): ?><p><?= View::escape($article['summary']) ?></p><?php endif; ?>
    <?php if ($article['image'] !== ''): ?><img src="<?= View::escape($article['image']) ?>" alt="<?= View::escape($article['title']) ?>" style="max-width:100%;height:auto"><?php endif; ?>
    <div style="white-space:pre-wrap"><?= View::escape($article['body']) ?></div>
</article>

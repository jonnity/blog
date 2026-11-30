# 公開手順

## 背景

dev から main への公開 PR をマージすると、main にだけマージコミットができ、公開のたびに dev が main より遅れていました（Issue #663）。
この遅れを防ぐため、公開 PR を廃止し、dev の先頭まで main を fast-forward する方式 3 を採用しました。

## 公開前の確認

1. `git fetch origin` でリモートブランチの情報を更新し、以下のコミット数を確認します。

   * `git rev-list --count origin/main..origin/dev` が `1` 以上であること。`0` の場合は公開する差分がありません。
   * `git rev-list --count origin/dev..origin/main` が `0` であること。`1` 以上の場合は先に main を dev に取り込み、取り込み後にもう一度確認します。

2. ローカルの dev を更新し、`git rev-parse` が同じコミット ID を 2 行出力することを確認します。

   ```sh
   git switch dev
   git merge --ff-only origin/dev
   git rev-parse dev origin/dev
   ```

3. 未コミットの変更がない状態で、dev のビルドが通ることを確認します。CI の `test` ではビルドを実行しないため、以下を実行します。

   ```sh
   npm ci && npm run build
   ```

## 公開手順

人または worker の承認を得てから、以下を実行します。

```sh
git fetch origin && git push origin dev:main
```

main の更新は fast-forward のみにし、force push は使いません。main は `deploy-main.yml` を起動するためだけに使い、main に直接コミットしたり、公開用のマージコミットを作ったりしません。

main には PR 必須・`test` チェック必須のブランチ保護があり、管理者（admin）だけが保護を迂回して push できます。保護の設定は変更しません。ブランチ保護で push が拒否されたら、権限のある人が公開前の確認を行ってから実行します。

## 公開後の確認

1. GitHub Actions で、push したコミットの `deploy-main.yml` が正常に完了したことを確認します。
2. <https://jonnity.com> を開き、公開した変更が反映されていることを確認します。

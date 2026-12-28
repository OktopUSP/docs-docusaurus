# Oktopus Controller Docs (Docusaurus)

Source of [docs.oktopus-solutions.com](https://docs.oktopus-solutions.com), built with Docusaurus. All documentation changes are made in this repository.

## History: one-time import from GitBook

> [!WARNING]
> **We no longer use GitBook or import from it.** Do not run `npm run import`: it deletes and regenerates `docs/`, `static/img/assets/` and `sidebars.ts` from the old source, overwriting every change made here since the migration. Edit those files directly.

The documentation was originally hosted on GitBook, with its source in [OktopUSP/docs](https://github.com/OktopUSP/docs). It was migrated once with `scripts/import-gitbook.mjs`, which is kept for reference only.

The script converted GitBook-specific syntax as follows, which explains some of the markup in `docs/`:

| GitBook | Docusaurus |
| --- | --- |
| `{% hint style="..." %}` | `:::info` / `:::warning` / `:::danger` / `:::tip` |
| `{% tabs %}` / `{% tab %}` | `<Tabs>` / `<TabItem>` |
| `{% stepper %}` / `{% step %}` | `<Steps>` / `<Step>` (`src/components/Steps.tsx`) |
| `{% embed url="..." %}` | `<Embed>` (`src/components/Embed.tsx`) |
| `{% code title="..." %}` | fenced code block `title="..."` |
| `<pre><code>` HTML blocks | fenced code blocks |
| `<figure>` | Markdown image with `<figcaption>` |
| `hidden: true` front matter | `unlisted: true`, left out of the sidebar |
| `description` / `cover` front matter | lead paragraph / cover image under the title |

## Develop

```bash
npm install
npm start
npm run build
```

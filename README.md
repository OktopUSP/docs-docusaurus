# Oktopus Controller Docs (Docusaurus)

Source of [docs.oktopus-solutions.com](https://docs.oktopus-solutions.com), built with Docusaurus. All documentation changes are made in this repository.

## Import content from GitBook

```bash
mkdir -p /tmp/gitbook-src
git -C ../docs archive origin/main | tar -x -C /tmp/gitbook-src
npm run import -- /tmp/gitbook-src
```

The import regenerates `docs/`, `static/img/assets/` and `sidebars.ts`. It converts GitBook-specific syntax:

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

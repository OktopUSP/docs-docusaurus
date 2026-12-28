import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Oktopus Controller Docs',
  tagline: 'Multi-vendor CPE and IoT device management with USP (TR-369) and CWMP (TR-069)',
  favicon: 'img/logo.png',

  future: {
    v4: true,
  },

  url: 'https://docs.oktopus-solutions.com',
  baseUrl: '/',
  trailingSlash: false,

  organizationName: 'OktopUSP',
  projectName: 'docs',

  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  plugins: ['./plugins/gitbook-url-redirects.js'],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/logo.png',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Oktopus Controller Docs',
      logo: {
        alt: 'Oktopus',
        src: 'img/logo.png',
      },
      items: [
        {
          href: 'https://join.slack.com/t/oktopustr-369/shared_invite/zt-1znmrbr52-3AXgOlSeQTPQW8_Qhn3C4g',
          label: 'Slack',
          position: 'right',
        },
        {
          href: 'https://www.oktopus-solutions.com/contact',
          label: 'Contact',
          position: 'right',
        },
        {
          href: 'https://github.com/OktopUSP/oktopus',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'lua', 'json', 'yaml', 'docker', 'ini', 'go'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;

const { themes } = require('prism-react-renderer');
module.exports = {
  title: 'VSUEDK',
  tagline: 'Villains Studio Unreal Engine Development Kit',
  url: 'https://villains-studio.github.io',
  baseUrl: '/VSUEDK-Docs/',
  organizationName: 'Villains-Studio',
  projectName: 'VSUEDK-Docs',
  favicon: 'img/wolf-favicon.svg',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  i18n: { defaultLocale: 'en', locales: ['en'] },
  plugins: [['@docusaurus/plugin-client-redirects', {
    redirects: ['','/next'].flatMap(version => [
      { from: `/docs${version}/guides`, to: `/docs${version}/plugins/` },
      { from: `/docs${version}/guides/object-pool`, to: `/docs${version}/plugins/common/object-pool/` },
      { from: `/docs${version}/guides/positional-voice`, to: `/docs${version}/plugins/integrations/multiplayer-voice-chat/` },
    ]),
  }]],
  presets: [['classic', {
    docs: {
      sidebarPath: './sidebars.js',
      editUrl: 'https://github.com/Villains-Studio/VSUEDK-Docs/edit/main/',
      versions: { current: { label: 'Next (preview)' }, 'ue57-preview': { label: 'UE 5.7 preview' } },
    },
    blog: false,
    theme: { customCss: './src/css/custom.css' },
  }]],
  themeConfig: {
    colorMode: { defaultMode: 'dark', disableSwitch: false, respectPrefersColorScheme: false },
    navbar: {
      title: 'VSUEDK',
      logo: { alt: '', src: 'img/wolf-on-light.svg', srcDark: 'img/wolf-on-dark.svg', width: 28, height: 28 },
      items: [
        { type: 'docSidebar', sidebarId: 'guide', label: 'Documentation', position: 'left' },
        { type: 'docsVersionDropdown', position: 'left' },
        { href: 'https://github.com/Villains-Studio/VSUEDK-Docs', label: 'Docs source', position: 'right' },
      ],
    },
    footer: { style: 'dark', copyright: 'Villains Studio · VSUEDK Documentation' },
    prism: { theme: themes.github, darkTheme: themes.dracula, additionalLanguages: ['cpp'] },
  },
};

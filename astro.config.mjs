// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';
import starlightLlmsTxt from 'starlight-llms-txt';
import starlightClientMermaid from '@pasqal-io/starlight-client-mermaid';

// https://astro.build/config
export default defineConfig({
  site: "https://unfault.dev",
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    react(),
    starlight({
      title: 'unfault',
      plugins: [starlightLlmsTxt(), starlightClientMermaid()],
      description: 'A tool that helps developers build AI-assisted software properly.',
      logo: {
        light: './src/assets/unfault-logo-dark.png',
        dark: './src/assets/unfault-logo-white.png',
      },
      social: [
        {
          label: 'GitHub',
          icon: 'github',
          href: 'https://github.com/unfault/unfault'
        }
      ],
      sidebar: [
        {
          label: 'Start Here',
          items: [
            { label: 'Installation', slug: 'docs/installation' },
            { label: 'Quick Start', slug: 'docs/quick-start' },
          ]
        },
        {
          label: 'Concepts',
          collapsed: true,
          items: [
            { label: 'How It Works', slug: 'docs/concepts/how-it-works' },
            { label: 'Cognitive Context', slug: 'docs/concepts/cognitive-context' },
            { label: 'Facts', slug: 'docs/concepts/facts' },
            { label: 'Dimensions', slug: 'docs/concepts/dimensions' },
            { label: 'Workspaces', slug: 'docs/concepts/workspaces-sessions' },
          ]
        },
        {
          label: 'Tutorials',
          collapsed: true,
          items: [
            { label: 'Your First Finding', slug: 'docs/tutorials/first-finding' },
            { label: 'Adding to Your Project', slug: 'docs/tutorials/existing-project' },
          ]
        },
        {
          label: 'Guides',
          collapsed: false,
          items: [
            { label: 'Copy/Paste Oneliners', slug: 'docs/guides/oneliners' },
            { label: 'CLI Usage', slug: 'docs/guides/cli' },
            { label: 'Pre-commit Review', slug: 'docs/guides/pre-commit-review' },
            { label: 'Understanding Code', slug: 'docs/guides/understanding-code' },
            { label: 'Querying the Codebase', slug: 'docs/guides/asking-questions' },
            { label: 'External Integrations', slug: 'docs/guides/external-integrations' },
            { label: 'Explore the Code Graph', slug: 'docs/guides/code-graph' },
            { label: 'SLO Discovery', slug: 'docs/guides/slo-discovery' },
            { label: 'Fault Injection', slug: 'docs/guides/fault' },
            { label: 'LSP / Editor Integration', slug: 'docs/guides/vscode' },
            { label: 'Use with AI Agents', slug: 'docs/guides/agents' },
            { label: 'CI/CD Integration', slug: 'docs/guides/cicd' },
            { label: 'Suppressing Rules', slug: 'docs/guides/suppressing-rules' },
            { label: 'Monorepo Setup', slug: 'docs/guides/monorepos' },
            { label: 'Troubleshooting', slug: 'docs/guides/troubleshooting' },
          ]
        },
        {
          label: 'Contributing',
          collapsed: true,
          items: [
            { label: 'How to Contribute', slug: 'docs/contributing' },
            { label: 'Architecture', slug: 'docs/contributing/architecture' },
          ]
        },
        {
          label: 'Reference',
          collapsed: true,
          items: [
            { label: 'CLI Commands', slug: 'docs/reference/cli' },
            { label: 'World Model', slug: 'docs/reference/world-model' },
            {
              label: 'Rules',
              collapsed: true,
              items: [
                { label: 'Overview', slug: 'docs/reference/rules' },
                {
                  label: 'Python',
                  collapsed: true,
                  autogenerate: { directory: 'docs/reference/rules/python' }
                },
                {
                  label: 'Go',
                  collapsed: true,
                  autogenerate: { directory: 'docs/reference/rules/go' }
                },
                {
                  label: 'Rust',
                  collapsed: true,
                  autogenerate: { directory: 'docs/reference/rules/rust' }
                },
                {
                  label: 'TypeScript',
                  collapsed: true,
                  autogenerate: { directory: 'docs/reference/rules/typescript' }
                },
              ]
            },
            { label: 'Configuration', slug: 'docs/reference/configuration' },
            { label: 'Output Reference', slug: 'docs/reference/api' },
          ]
        }
      ],
      customCss: [
        './src/styles/globals.css',
        './src/styles/starlight.css'
      ]
    })
  ]
});

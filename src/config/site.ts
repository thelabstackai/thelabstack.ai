/** Site-wide configuration. Every outbound link on the portal is defined here or in the registry. */
const ORG = 'thelabstackai';
const REPO = `${ORG}/thelabstack.ai.github.io`;

export const site = {
  name: 'TheLabStack.ai',
  shortName: 'TheLabStack',
  url: 'https://thelabstack.ai',
  tagline: 'Build. Experiment. Share.',
  positioning: 'Your Digital Engineering Lab.',
  description:
    'AI experiments, developer utilities and open-source tools. One ecosystem. Built by developers, for everyone.',
  ogImage: '/images/og.png',
  locale: 'en_US',
  github: {
    org: ORG,
    orgUrl: `https://github.com/${ORG}`,
    repoUrl: `https://github.com/${REPO}`,
    /** Public GitHub API — used client-side, with a graceful fallback, to list org repositories. */
    reposApi: `https://api.github.com/users/${ORG}/repos?sort=updated&per_page=6&type=owner`,
    issues: `https://github.com/${REPO}/issues`,
    newIssue: `https://github.com/${REPO}/issues/new?template=bug_report.yml`,
    suggestTool: `https://github.com/${REPO}/issues/new?template=tool_suggestion.yml`,
    contributing: `https://github.com/${REPO}/blob/main/CONTRIBUTING.md`,
    docs: `https://github.com/${REPO}/tree/main/docs`,
    discussions: `https://github.com/${REPO}/issues`,
  },
  /** Contact goes through GitHub so no personal email address is published on the site. */
  contactUrl: `https://github.com/${REPO}/issues/new?template=contact.yml`,
} as const;

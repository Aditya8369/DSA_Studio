# Contributing to DSA Studio

Thank you for contributing. By submitting a contribution for inclusion in DSA Studio, you confirm that the contribution is intended to be distributed under the project's licence:

- **Licence:** GNU Affero General Public License v3.0 only (`AGPL-3.0-only`)
- **Copyright:** Contributors retain copyright in their contributions unless they enter a separate written agreement stating otherwise.
- **Rights:** You must have the right to submit the code, documentation, assets or other material you contribute.
- **Third-party material:** Contributions must not contain incompatible or unauthorised third-party code or assets. Preserve applicable third-party copyright and licence notices.
- **No license assignment:** DSA Studio does not require a Contributor Licence Agreement (CLA), copyright assignment or retroactive consent.

This policy applies prospectively to contributions submitted after it is published. It does not amend or revoke licences granted by the project or individual copyright holders for earlier releases or contributions.

## Table of Contents

- [Contribution Workflow](#contribution-workflow)
- [Before Getting Started](#before-getting-started)
- [Development](#development)
  - [Useful Development Commands](#useful-development-commands)
  - [Pull Request Checklist](#pull-request-checklist)
- [Before Submitting](#before-submitting)
- [Thank You](#thank-you)

## Contribution Workflow

```text
Fork Repository
      ↓
Clone Your Fork
      ↓
Install Dependencies
      ↓
Create a Branch
      ↓
Make Your Changes
      ↓
Test Your Changes
      ↓
Commit & Push
      ↓
Open a Pull Request
      ↓
Code Review & Merge
```

## Before Getting Started

Before picking up an issue, please make sure to follow these guidelines:

- Use a supported Node.js version (`>=20.0.0`), with `v24.x` recommended as specified in the `.nvmrc` and `package.json` files.
- Check the existing issues to ensure that the same problem or feature hasn't already been reported.
- Go through the project documentation to understand its structure and contribution guidelines.
- If the maintainers require it, wait for the issue to be assigned to you before starting work.
- Create a separate Pull Request for each issue. Avoid combining multiple issues into a single PR.
- Keep every Pull Request focused on one specific feature or bug fix.
- For major features or changes to the project architecture, open an issue first and discuss your proposal with the maintainers before implementation.

## Development

1. Fork the repository using the Fork button on the project's repository page on GitHub.

2. Clone the repository on your personal computer using the Git command:
   ```bash
   git clone https://github.com/<your-username>/<repository>.git
   ```

3. Use the following commands to set up and run the project locally on your computer.

   ### Useful Development Commands

| Command | Description |
|:---|:---|
| `npm install` | Install project dependencies |
| `npm test` | Run automated tests |
| `npm run lint` | Check code quality and formatting |
| `npm run build` | Create a production build |

4. Run 
   ```bash 
   npm run dev
   ```
   on your terminal to run the project and explore its UI, UX, features, bugs, and functionality.
5. After this, create a new branch to work on your changes using the command:
   ```bash
   git checkout -b fix/description-of-your-issue
   ``` 
 ```markdown
You may also use other prefixes depending on the nature of your issue:

| Prefix | Purpose | Example |
|:---|:---|:---|
| `feat/` | New features | `feat/user-authentication` |
| `fix/` | Bug fixes | `fix/navbar-responsiveness` |
| `docs/` | Documentation changes | `docs/update-contributing` |
| `style/` | UI and styling changes | `style/improve-search-bar` |
| `refactor/` | Code improvements | `refactor/api-structure` |
   

   

6. Implement the necessary changes directly in the codebase. Feel free to experiment using a trial-and-error approach: modify the code, run the application locally, and observe the changes in the browser to verify that everything works as expected. Follow these guidelines:
- Follow the existing code structure and conventions.
- Write readable and maintainable code.
- Avoid unnecessary modifications.
- Ensure responsiveness across different screen sizes.
- Test your changes locally.
- Avoid introducing breaking changes.

7. Commit your changes with a proper description of your changes.
   Example:
   ```bash
   git add .
   git commit -m "fix: improve navbar responsiveness"
   git commit -m "feat: add user authentication"
   git commit -m "docs: update contributing guidelines"
   ```

8. Submit a Pull Request to the original repository by following these guidelines:
- Push your branch to your fork.
   ```bash
   git push origin your-branch-name
   ```
- Open a Pull Request against the original repository.
- Provide a descriptive PR title.
- Explain what changes you made and why.
- Link the related issue using Closes #issue-number.
- Include screenshots or recordings for UI changes.
- Respond to review comments and make requested changes.

### Pull Request Checklist

Before submitting your PR, make sure:

- [ ] My changes address the intended issue.
- [ ] I have tested my changes locally.
- [ ] My code follows the existing project conventions.
- [ ] I have not introduced unnecessary changes.
- [ ] My changes do not introduce new errors or warnings.
- [ ] I have included screenshots for UI changes, where applicable.
- [ ] I have linked the relevant issue.

9. Wait for the maintainers to review your Pull Request. Make any additional changes requested during the review process and ensure that all required checks pass before your contribution is merged.

## Before Submitting


- Review the [GNU AGPL v3.0 licence](LICENSE).
- Make sure added dependencies are compatible with AGPL-3.0-only and preserve their own licence metadata and notices.
- Do not include copied code or assets unless you have verified that their licence permits inclusion and that all required notices are preserved.
- Keep changes focused and avoid unrelated application changes.

## Thank You

Thank you for taking the time to contribute to **DSA_Studio**.

Your contributions help make this repository a better place for learning, experimentation, and collaboration.

Happy Coding! 🚀

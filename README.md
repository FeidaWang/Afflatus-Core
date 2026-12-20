# Afflatus Core

Tested browser utilities for chart rendering, calendar calculations, reading controls, market sessions and interaction handling.

Use Node.js 22.22.2 or a more recent supported LTS version.

```sh
npm ci --ignore-scripts
npm test
npm run typecheck
```

The sync workflow checks the reviewed public export twice an hour. Only existing source and test modules can be refreshed. The sync job never executes imported code. Tests run separately with read-only permissions.

CI also checks the public website in Chromium and WebKit, exercises keyboard navigation on the election maps, and samples Lighthouse performance. Live measurements vary with network conditions. These checks do not deploy the website.

See LICENSE and LICENSE.solarlunar for the project and lunar calendar table licenses.

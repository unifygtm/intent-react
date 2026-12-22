# Unify Intent React

Library for using the [Unify Intent JS Client](https://github.com/unifygtm/intent-js-client) in a React app.

## Installation

### npm

```Shell
npm install @unifygtm/intent-react
```

### yarn

```Shell
yarn add @unifygtm/intent-react
```

## Usage

Wrap your React app in a `UnifyIntentProvider`:

```TSX
import {
  UnifyIntentClient,
  UnifyIntentClientConfig,
  UnifyIntentProvider
} from '@unifygtm/intent-react';

const writeKey = 'YOUR_PUBLIC_API_KEY';

const config: UnifyIntentClientConfig = {
  autoPage: true,
  autoIdentify: false,
};

const intentClient = new UnifyIntentClient(writeKey, config);

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);

root.render(
  <UnifyIntentProvider intentClient={intentClient}>
    <App />
  </UnifyIntentProvider>
);
```

Then, any components rendered in your app can access the intent client
using the `useUnifyIntent` hook:

```TSX
import { useUnifyIntent } from '@unifygtm/intent-react';

const SomeComponent = () => {
  // However you access the current user...
  const currentUser = useCurrentUser();

  const unify = useUnifyIntent();

  useEffect(() => {
    // Log an identify event for the current user
    unify.identify(currentUser.emailAddress);
  }, [currentUser.emailAddress]);
};
```

## License

Licensed under the [MIT License](LICENSE). See [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES) for the licenses of bundled dependencies.

### Checking a release

Run `pnpm build` with the frozen lockfile. The build copies the prebuilt JS client's `THIRD_PARTY_NOTICES` and preserves its legal comments. Review and commit any changes to the notices. React stays external.

Run `pnpm pack` to create the release archive. The `prepack` check rejects stale bundles or notices and requires a client with its own license and notices. The minimum client version in `package.json` must match the version used to build the release. Before publishing, inspect the archive for `LICENSE`, `THIRD_PARTY_NOTICES` and both JavaScript bundles.

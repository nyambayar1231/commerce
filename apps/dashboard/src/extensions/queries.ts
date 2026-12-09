// Adapted from saleor-dashboard: src/extensions/queries.ts and src/fragments/apps.ts
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's app queries without manifest apps, metadata, webhooks and brand logos (PLAN M20.3):
// the installed extensions list and one app with its permissions and token tails.
import { gql } from "@apollo/client";

export const appPermissionFragment = gql`
  fragment AppPermission on Permission {
    code
    name
  }
`;

export const appTokenFragment = gql`
  fragment AppToken on AppToken {
    id
    name
    authToken
  }
`;

export const appFragment = gql`
  ${appPermissionFragment}
  ${appTokenFragment}
  fragment App on App {
    id
    name
    isActive
    permissions {
      ...AppPermission
    }
    tokens {
      ...AppToken
    }
  }
`;

// Saleor's installed-extensions list asks for the first 100 apps (no pagination there either).
export const extensionsList = gql`
  query ExtensionsList {
    apps(first: 100) {
      edges {
        node {
          id
          name
          isActive
        }
      }
    }
  }
`;

export const appDetails = gql`
  ${appFragment}
  query AppDetails($id: ID!) {
    app(id: $id) {
      ...App
    }
  }
`;

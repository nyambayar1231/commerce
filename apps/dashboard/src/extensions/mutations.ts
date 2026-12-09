// Adapted from saleor-dashboard: src/extensions/mutations.ts (BSD-3-Clause, Copyright (c) 2020-2021,
// Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's custom-app mutations, without manifest install, webhooks and plugins (PLAN M20.3).
import { gql } from "@apollo/client";

import { appFragment, appTokenFragment } from "./queries";

export const appErrorFragment = gql`
  fragment AppError on AppError {
    code
    field
    message
    permissions
  }
`;

export const createApp = gql`
  ${appErrorFragment}
  mutation AppCreate($input: AppInput!) {
    appCreate(input: $input) {
      app {
        id
      }
      authToken
      errors {
        ...AppError
      }
    }
  }
`;

export const updateApp = gql`
  ${appErrorFragment}
  ${appFragment}
  mutation AppUpdate($id: ID!, $input: AppInput!) {
    appUpdate(id: $id, input: $input) {
      app {
        ...App
      }
      errors {
        ...AppError
      }
    }
  }
`;

export const removeApp = gql`
  ${appErrorFragment}
  mutation AppDelete($id: ID!) {
    appDelete(id: $id) {
      errors {
        ...AppError
      }
    }
  }
`;

export const activateApp = gql`
  ${appErrorFragment}
  mutation AppActivate($id: ID!) {
    appActivate(id: $id) {
      errors {
        ...AppError
      }
    }
  }
`;

export const deactivateApp = gql`
  ${appErrorFragment}
  mutation AppDeactivate($id: ID!) {
    appDeactivate(id: $id) {
      errors {
        ...AppError
      }
    }
  }
`;

export const createAppToken = gql`
  ${appErrorFragment}
  ${appTokenFragment}
  mutation AppTokenCreate($input: AppTokenInput!) {
    appTokenCreate(input: $input) {
      appToken {
        ...AppToken
      }
      authToken
      errors {
        ...AppError
      }
    }
  }
`;

export const removeAppToken = gql`
  ${appErrorFragment}
  mutation AppTokenDelete($id: ID!) {
    appTokenDelete(id: $id) {
      errors {
        ...AppError
      }
    }
  }
`;

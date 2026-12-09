import { GraphQLError, getOperationAST } from "graphql";
import type { Plugin } from "graphql-yoga";
import type { Context } from "./context.ts";

// App tokens are query-only (ADR-0017, a deviation from Saleor): a request authenticated as an
// app may not run a mutation or a subscription. The check runs before execution, so no resolver
// (and no side effect) ever starts. The error is Saleor's PermissionDenied shape.

const REFUSED = "App tokens may only run queries.";

const refusal = () =>
  new GraphQLError(REFUSED, { extensions: { exception: { code: "PermissionDenied" } } });

export function useQueryOnlyApps(): Plugin {
  const check = ({
    args,
    setResultAndStopExecution,
  }: {
    args: {
      contextValue?: unknown;
      document: Parameters<typeof getOperationAST>[0];
      operationName?: string | null;
    };
    setResultAndStopExecution: (result: { errors: GraphQLError[] }) => void;
  }) => {
    if ((args.contextValue as Partial<Context>)?.app == null) return;
    const operation = getOperationAST(args.document, args.operationName)?.operation;
    if (operation === "mutation" || operation === "subscription") {
      setResultAndStopExecution({ errors: [refusal()] });
    }
  };
  return { onExecute: check, onSubscribe: check };
}

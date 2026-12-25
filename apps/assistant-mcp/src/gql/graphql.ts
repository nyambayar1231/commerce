/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
export type DateTimeRangeInput = {
  /** Start date. */
  gte?: string | null | undefined;
  /** End date. */
  lte?: string | null | undefined;
};

export type OrderChargeStatusEnum =
  | 'FULL'
  | 'NONE'
  | 'OVERCHARGED'
  | 'PARTIAL';

/** Filter by charge status. */
export type OrderChargeStatusEnumFilterInput = {
  /** The value equal to. */
  eq?: OrderChargeStatusEnum | null | undefined;
  /** The value included in. */
  oneOf?: Array<OrderChargeStatusEnum> | null | undefined;
};

export type OrderStatus =
  | 'CANCELED'
  | 'DRAFT'
  | 'FULFILLED'
  | 'PARTIALLY_FULFILLED'
  | 'UNFULFILLED';

/** Filter by order status. */
export type OrderStatusEnumFilterInput = {
  /** The value equal to. */
  eq?: OrderStatus | null | undefined;
  /** The value included in. */
  oneOf?: Array<OrderStatus> | null | undefined;
};

export type OrderWhereInput = {
  /** Filter by charge status. */
  chargeStatus?: OrderChargeStatusEnumFilterInput | null | undefined;
  /** Filter order by created at date. */
  createdAt?: DateTimeRangeInput | null | undefined;
  /** Filter by order IDs. */
  ids?: Array<string | number> | null | undefined;
  /** Filter by order status. */
  status?: OrderStatusEnumFilterInput | null | undefined;
};

export type AssistantMoneyFragment = { amount: number, currency: string };

export type AssistantOrderSummaryFragment = { number: string, created: string, status: OrderStatus, chargeStatus: OrderChargeStatusEnum, userEmail: string | null, total: { gross: { amount: number, currency: string } }, totalCharged: { amount: number, currency: string } };

export type AssistantOrdersQueryVariables = Exact<{
  first: number;
  after?: string | null | undefined;
  where?: OrderWhereInput | null | undefined;
  search?: string | null | undefined;
}>;


export type AssistantOrdersQuery = { orders: { totalCount: number | null, pageInfo: { hasNextPage: boolean, endCursor: string | null }, edges: Array<{ node: { number: string, created: string, status: OrderStatus, chargeStatus: OrderChargeStatusEnum, userEmail: string | null, total: { gross: { amount: number, currency: string } }, totalCharged: { amount: number, currency: string } } }> } | null };

export type AssistantOrderDetailQueryVariables = Exact<{
  first: number;
  search: string;
}>;


export type AssistantOrderDetailQuery = { orders: { edges: Array<{ node: { shippingMethodName: string | null, number: string, created: string, status: OrderStatus, chargeStatus: OrderChargeStatusEnum, userEmail: string | null, shippingAddress: { city: string } | null, shippingPrice: { gross: { amount: number, currency: string } }, totalBalance: { amount: number, currency: string }, lines: Array<{ productName: string, variantName: string, productSku: string | null, quantity: number, quantityFulfilled: number, totalPrice: { gross: { amount: number, currency: string } } }>, total: { gross: { amount: number, currency: string } }, totalCharged: { amount: number, currency: string } } }> } | null };

export type AssistantProductsQueryVariables = Exact<{
  first: number;
  after?: string | null | undefined;
  search?: string | null | undefined;
}>;


export type AssistantProductsQuery = { products: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, edges: Array<{ node: { name: string, description: string | null, isPublished: boolean, isWholesale: boolean, category: { name: string } | null, thumbnail: { url: string } | null, variants: Array<{ name: string, sku: string | null, trackInventory: boolean, price: { amount: number, currency: string }, stocks: Array<{ quantity: number, quantityAllocated: number, warehouse: { name: string } }> | null }> } }> } | null };

export type AssistantCustomerOrdersQueryVariables = Exact<{
  search: string;
  first: number;
}>;


export type AssistantCustomerOrdersQuery = { customers: { edges: Array<{ node: { email: string, firstName: string, lastName: string, orders: { totalCount: number | null, edges: Array<{ node: { number: string, created: string, status: OrderStatus, chargeStatus: OrderChargeStatusEnum, userEmail: string | null, total: { gross: { amount: number, currency: string } }, totalCharged: { amount: number, currency: string } } }> } | null } }> } | null };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const AssistantMoneyFragmentDoc = new TypedDocumentString(`
    fragment AssistantMoney on Money {
  amount
  currency
}
    `, {"fragmentName":"AssistantMoney"}) as unknown as TypedDocumentString<AssistantMoneyFragment, unknown>;
export const AssistantOrderSummaryFragmentDoc = new TypedDocumentString(`
    fragment AssistantOrderSummary on Order {
  number
  created
  status
  chargeStatus
  userEmail
  total {
    gross {
      ...AssistantMoney
    }
  }
  totalCharged {
    ...AssistantMoney
  }
}
    fragment AssistantMoney on Money {
  amount
  currency
}`, {"fragmentName":"AssistantOrderSummary"}) as unknown as TypedDocumentString<AssistantOrderSummaryFragment, unknown>;
export const AssistantOrdersDocument = new TypedDocumentString(`
    query AssistantOrders($first: Int!, $after: String, $where: OrderWhereInput, $search: String) {
  orders(
    first: $first
    after: $after
    where: $where
    search: $search
    sortBy: {field: CREATED_AT, direction: DESC}
  ) {
    totalCount
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        ...AssistantOrderSummary
      }
    }
  }
}
    fragment AssistantMoney on Money {
  amount
  currency
}
fragment AssistantOrderSummary on Order {
  number
  created
  status
  chargeStatus
  userEmail
  total {
    gross {
      ...AssistantMoney
    }
  }
  totalCharged {
    ...AssistantMoney
  }
}`) as unknown as TypedDocumentString<AssistantOrdersQuery, AssistantOrdersQueryVariables>;
export const AssistantOrderDetailDocument = new TypedDocumentString(`
    query AssistantOrderDetail($first: Int!, $search: String!) {
  orders(first: $first, search: $search) {
    edges {
      node {
        ...AssistantOrderSummary
        shippingMethodName
        shippingAddress {
          city
        }
        shippingPrice {
          gross {
            ...AssistantMoney
          }
        }
        totalBalance {
          ...AssistantMoney
        }
        lines {
          productName
          variantName
          productSku
          quantity
          quantityFulfilled
          totalPrice {
            gross {
              ...AssistantMoney
            }
          }
        }
      }
    }
  }
}
    fragment AssistantMoney on Money {
  amount
  currency
}
fragment AssistantOrderSummary on Order {
  number
  created
  status
  chargeStatus
  userEmail
  total {
    gross {
      ...AssistantMoney
    }
  }
  totalCharged {
    ...AssistantMoney
  }
}`) as unknown as TypedDocumentString<AssistantOrderDetailQuery, AssistantOrderDetailQueryVariables>;
export const AssistantProductsDocument = new TypedDocumentString(`
    query AssistantProducts($first: Int!, $after: String, $search: String) {
  products(first: $first, after: $after, search: $search) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        name
        description
        isPublished
        isWholesale
        category {
          name
        }
        thumbnail(size: 512) {
          url
        }
        variants {
          name
          sku
          trackInventory
          price {
            ...AssistantMoney
          }
          stocks {
            quantity
            quantityAllocated
            warehouse {
              name
            }
          }
        }
      }
    }
  }
}
    fragment AssistantMoney on Money {
  amount
  currency
}`) as unknown as TypedDocumentString<AssistantProductsQuery, AssistantProductsQueryVariables>;
export const AssistantCustomerOrdersDocument = new TypedDocumentString(`
    query AssistantCustomerOrders($search: String!, $first: Int!) {
  customers(first: 5, search: $search) {
    edges {
      node {
        email
        firstName
        lastName
        orders(first: $first) {
          totalCount
          edges {
            node {
              ...AssistantOrderSummary
            }
          }
        }
      }
    }
  }
}
    fragment AssistantMoney on Money {
  amount
  currency
}
fragment AssistantOrderSummary on Order {
  number
  created
  status
  chargeStatus
  userEmail
  total {
    gross {
      ...AssistantMoney
    }
  }
  totalCharged {
    ...AssistantMoney
  }
}`) as unknown as TypedDocumentString<AssistantCustomerOrdersQuery, AssistantCustomerOrdersQueryVariables>;
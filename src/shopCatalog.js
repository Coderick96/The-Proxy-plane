export const monthlyCreditSku=id=>/^credits_monthly(?:_(20|50|100))?$/.test(id||'');
// New shop sales are separate from legacy entitlements and webhook fulfillment.
export const SHOP_PRODUCT_IDS=new Set(['studio_unlock','credits_10','credits_30','credits_80','credits_monthly','credits_monthly_20','credits_monthly_50','credits_monthly_100','storage_monthly']);
export const isShopProduct=product=>SHOP_PRODUCT_IDS.has(product?.id);

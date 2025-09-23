import { Decimal } from "decimal.js";

// Format currency
export function formatCurrency(amount: string | number, currency: string = "IDR"): string {
  // Special formatting for Indonesian Rupiah
  if (currency === "IDR") {
    const formatter = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
    
    return formatter.format(typeof amount === "string" ? parseFloat(amount) : amount);
  }
  
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  });
  
  return formatter.format(typeof amount === "string" ? parseFloat(amount) : amount);
}

// Calculate investment performance
export function calculateInvestmentPerformance(purchasePrice: string, currentPrice: string, quantity: string) {
  const costBasis = new Decimal(purchasePrice).mul(quantity);
  const currentValue = new Decimal(currentPrice).mul(quantity);
  const gainLoss = currentValue.minus(costBasis);
  const gainLossPercent = gainLoss.div(costBasis).mul(100);
  
  return {
    costBasis: costBasis.toString(),
    currentValue: currentValue.toString(),
    gainLoss: gainLoss.toString(),
    gainLossPercent: gainLossPercent.toString(),
  };
}

// Calculate asset depreciation
export function calculateAssetDepreciation(purchaseCost: string, depreciationRate: string, years: number) {
  const cost = new Decimal(purchaseCost);
  const rate = new Decimal(depreciationRate).div(100);
  
  // Straight line depreciation
  const annualDepreciation = cost.mul(rate);
  const totalDepreciation = annualDepreciation.mul(years);
  const currentValue = cost.minus(totalDepreciation);
  
  return {
    annualDepreciation: annualDepreciation.toString(),
    totalDepreciation: totalDepreciation.toString(),
    currentValue: currentValue.toString(),
  };
}
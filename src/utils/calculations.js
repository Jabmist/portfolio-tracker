// Portfolio calculation utilities

export function calculateHoldingMetrics(position, marketData) {
  const currentPrice = marketData.price;
  const marketValue = position.quantity * currentPrice;
  const costValue = position.quantity * position.costBasis;
  const unrealizedGainLoss = marketValue - costValue;
  const unrealizedGainLossPct = (unrealizedGainLoss / costValue) * 100;
  const dailyPL = position.quantity * currentPrice * (marketData.dailyChange / 100);

  return {
    currentPrice,
    marketValue,
    costValue,
    unrealizedGainLoss,
    unrealizedGainLossPct,
    dailyPL,
  };
}

export function calculatePortfolioMetrics(holdings) {
  const totalValue = holdings.reduce((sum, h) => sum + h.marketValue, 0);
  const totalCost = holdings.reduce((sum, h) => sum + h.costValue, 0);
  const totalUnrealizedGainLoss = totalValue - totalCost;
  const totalUnrealizedGainLossPct = totalCost > 0 ? (totalUnrealizedGainLoss / totalCost) * 100 : 0;
  const dailyPL = holdings.reduce((sum, h) => sum + h.dailyPL, 0);
  const dailyPLPct = totalValue > 0 ? (dailyPL / (totalValue - dailyPL)) * 100 : 0;

  // Calculate sector allocation
  const sectorAllocation = holdings.reduce((acc, h) => {
    const sector = h.sector || 'Other';
    if (!acc[sector]) {
      acc[sector] = { value: 0, percentage: 0 };
    }
    acc[sector].value += h.marketValue;
    return acc;
  }, {});

  Object.keys(sectorAllocation).forEach(sector => {
    sectorAllocation[sector].percentage = (sectorAllocation[sector].value / totalValue) * 100;
  });

  // Calculate asset class allocation
  const assetClassAllocation = holdings.reduce((acc, h) => {
    const assetClass = h.assetClass || 'Other';
    if (!acc[assetClass]) {
      acc[assetClass] = { value: 0, percentage: 0 };
    }
    acc[assetClass].value += h.marketValue;
    return acc;
  }, {});

  Object.keys(assetClassAllocation).forEach(assetClass => {
    assetClassAllocation[assetClass].percentage = (assetClassAllocation[assetClass].value / totalValue) * 100;
  });

  // Calculate individual position allocations
  const holdingsWithAllocation = holdings.map(h => ({
    ...h,
    allocation: totalValue > 0 ? (h.marketValue / totalValue) * 100 : 0,
  }));

  return {
    totalValue,
    totalCost,
    totalUnrealizedGainLoss,
    totalUnrealizedGainLossPct,
    dailyPL,
    dailyPLPct,
    sectorAllocation,
    assetClassAllocation,
    holdingsWithAllocation,
    positionCount: holdings.length,
  };
}

export function formatCurrency(value, decimals = 2) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPercent(value, decimals = 2) {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatNumber(value, decimals = 2) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

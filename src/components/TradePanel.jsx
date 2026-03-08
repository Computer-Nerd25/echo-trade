import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Zap, Target } from 'lucide-react';
import { toast } from 'sonner';
import { useTrade } from '../context/TradeContext';
import { isMarketOpen } from '../lib/marketHours';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Card, CardHeader, CardContent } from './ui/Card';
import { SwipeToBuy } from './SwipeToBuy';

export function TradePanel({ symbol, quote, loading, compact = false, hypeScore = 50, quote52wHigh }) {
  const { buy, sell, addLimitOrder, limitOrders, cancelLimitOrder, balance, portfolio, checkLimitOrders } = useTrade();
  const [quantity, setQuantity] = useState('');
  const [orderType, setOrderType] = useState('market');
  const [limitPrice, setLimitPrice] = useState('');

  const marketOpen = isMarketOpen();
  const currentPrice = (quote && (typeof quote.c === 'number' ? quote.c : quote.p)) ?? 0;
  const qty = parseInt(quantity, 10) || 0;
  const limitPriceNum = parseFloat(limitPrice) || 0;
  const totalCost = qty * (orderType === 'market' ? currentPrice : limitPriceNum);
  const totalCredit = qty * (orderType === 'market' ? currentPrice : limitPriceNum);
  const holding = portfolio.find((p) => p.symbol === symbol);
  const canBuy = totalCost > 0 && totalCost <= balance;
  const canSell = holding && qty > 0 && qty <= holding.shares;
  const canExecute = marketOpen && (orderType === 'market' ? (canBuy || canSell) : (canBuy || canSell) && limitPriceNum > 0);

  // Check limit orders when price updates
  useEffect(() => {
    if (symbol && currentPrice > 0 && (limitOrders?.length ?? 0) > 0) {
      checkLimitOrders?.(symbol, currentPrice);
    }
  }, [symbol, currentPrice, checkLimitOrders]);

  const maxAffordableShares = currentPrice > 0 ? Math.floor(balance / (orderType === 'market' ? currentPrice : limitPriceNum || currentPrice)) : 0;
  const setPercent = (pct) => {
    const price = orderType === 'market' ? currentPrice : limitPriceNum || currentPrice;
    if (price <= 0) return;
    if (pct === 1) setQuantity(String(maxAffordableShares));
    else setQuantity(String(Math.max(0, Math.floor((balance * pct) / price))));
  };

  const otherValue = portfolio.filter((p) => p.symbol !== symbol).reduce((acc, p) => acc + p.shares * p.avgPrice, 0);
  const thisPositionValue = (holding?.shares ?? 0) * currentPrice;
  const totalEquity = balance + otherValue + thisPositionValue;
  const afterBuyBalance = balance - totalCost;
  const afterBuyThisValue = ((holding?.shares ?? 0) + qty) * currentPrice;
  const afterBuyTotalEquity = afterBuyBalance + otherValue + afterBuyThisValue;
  const afterSellBalance = balance + totalCredit;
  const afterSellThisValue = (holding?.shares ?? 0) - qty > 0 ? ((holding?.shares ?? 0) - qty) * currentPrice : 0;
  const afterSellTotalEquity = afterSellBalance + otherValue + afterSellThisValue;
  const newWeightBuy = afterBuyTotalEquity > 0 ? (afterBuyThisValue / afterBuyTotalEquity) * 100 : 0;
  const newWeightSell = afterSellTotalEquity > 0 ? (afterSellThisValue / afterSellTotalEquity) * 100 : 0;

  const at52wHigh = quote52wHigh != null && currentPrice >= quote52wHigh * 0.99;
  const showHypeWarning = hypeScore >= 90 && at52wHigh && qty > 0 && canBuy;

  const handleBuy = () => {
    const price = orderType === 'market' ? currentPrice : limitPriceNum;
    if (!quote || qty <= 0 || price <= 0) return;
    if (totalCost > balance) {
      toast.error('Low Funds', { description: `You need $${(totalCost - balance).toFixed(2)} more.` });
      return;
    }
    if (orderType === 'limit') {
      addLimitOrder({ symbol, type: 'BUY', shares: qty, limitPrice: price });
      toast.success(`Limit buy order placed`, { description: `${qty} ${symbol} @ $${price.toFixed(2)}` });
      setQuantity('');
      setLimitPrice('');
      return;
    }
    if (!marketOpen) {
      toast.error('Market Closed', { description: 'Trading is only available during NYSE/NASDAQ hours.' });
      return;
    }
    buy(symbol, qty, price);
    setQuantity('');
    toast.success('Trade Executed', { description: `${qty} ${symbol} @ $${price.toFixed(2)}` });
  };

  const handleSell = () => {
    const price = orderType === 'market' ? currentPrice : limitPriceNum;
    if (!quote || qty <= 0 || price <= 0) return;
    if (!holding || qty > holding.shares) {
      toast.error('Insufficient shares', { description: `You own ${holding?.shares ?? 0} shares.` });
      return;
    }
    if (orderType === 'limit') {
      addLimitOrder({ symbol, type: 'SELL', shares: qty, limitPrice: price });
      toast.success(`Limit sell order placed`, { description: `${qty} ${symbol} @ $${price.toFixed(2)}` });
      setQuantity('');
      setLimitPrice('');
      return;
    }
    if (!marketOpen) {
      toast.error('Market Closed', { description: 'Trading is only available during NYSE/NASDAQ hours.' });
      return;
    }
    sell(symbol, qty, price);
    setQuantity('');
    toast.success('Trade Executed', { description: `${qty} ${symbol} @ $${price.toFixed(2)}` });
  };

  const openLimitOrders = (limitOrders || []).filter((o) => !o.filled && o.symbol === symbol);

  if (compact) {
    return (
      <div className="lg:hidden fixed bottom-16 left-0 right-0 z-30 p-4 border-t border-white/5 backdrop-blur-md bg-zinc-950/95">
        <div className="flex gap-3">
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Qty"
            className="w-20 px-3 py-2 rounded-lg bg-zinc-900/80 border border-zinc-700/50 text-zinc-100 text-center font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
          <Button variant="primary" className="flex-1" onClick={handleBuy} disabled={!canBuy || loading || !marketOpen}>
            <TrendingUp size={18} /> Buy
          </Button>
          <Button variant="destructive" className="flex-1" onClick={handleSell} disabled={!canSell || loading || !marketOpen}>
            <TrendingDown size={18} /> Sell
          </Button>
        </div>
        {!marketOpen && <Badge variant="warning" className="mt-2">Market Closed</Badge>}
        {holding && <p className="text-zinc-500 text-xs mt-2 text-center">Own: {holding.shares} shares</p>}
      </div>
    );
  }

  return (
    <Card className="sticky top-6 border-zinc-800/50 bg-zinc-900/30">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-zinc-100">Trade Station</h3>
          {!marketOpen && <Badge variant="warning">Market Closed</Badge>}
        </div>
        {symbol && <p className="text-zinc-500 text-sm">Trading: {symbol}</p>}
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-zinc-500 text-xs mb-2">Order Type</p>
          <div className="flex gap-2">
            <Button
              variant={orderType === 'market' ? 'primary' : 'outline'}
              size="sm"
              className="flex-1"
              onClick={() => setOrderType('market')}
            >
              <Zap size={14} /> Market
            </Button>
            <Button
              variant={orderType === 'limit' ? 'primary' : 'outline'}
              size="sm"
              className="flex-1"
              onClick={() => setOrderType('limit')}
            >
              <Target size={14} /> Limit
            </Button>
          </div>
        </div>
        {orderType === 'limit' && (
          <div>
            <label className="block text-zinc-500 text-sm mb-2">Limit Price</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              placeholder={`$${currentPrice.toFixed(2)}`}
              className="w-full px-4 py-3 rounded-lg border border-zinc-700/50 bg-zinc-900/50 text-zinc-100 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>
        )}

        <div>
          <p className="text-zinc-500 text-xs mb-2">Quick % of buying power</p>
          <div className="flex gap-2">
            {[0.1, 0.25, 0.5, 1].map((pct) => (
              <Button key={pct} variant="outline" size="sm" className="flex-1" onClick={() => setPercent(pct)}>
                {pct === 1 ? 'MAX' : `${pct * 100}%`}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-zinc-500 text-sm mb-2">Quantity</label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="0"
            className="w-full px-4 py-3 rounded-lg border border-zinc-700/50 bg-zinc-900/50 text-zinc-100 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
        </div>

        {qty > 0 && (
          <>
            <div className="text-sm text-zinc-500">
              <p>
                Total Cost (Buy): <span className="text-zinc-200 font-mono">${totalCost.toFixed(2)}</span>
              </p>
              <p>
                Total Credit (Sell): <span className="text-zinc-200 font-mono">${totalCredit.toFixed(2)}</span>
              </p>
            </div>
            {holding && <p className="text-zinc-500 text-sm">You own: {holding.shares} shares</p>}
            {showHypeWarning && (
              <div className="rounded-lg p-3 bg-amber-500/10 border border-amber-500/30">
                <p className="text-amber-400 text-sm">Caution: This stock is trending. Buying at the peak can be risky!</p>
              </div>
            )}
            <div className="rounded-lg p-3 bg-zinc-800/30 border border-zinc-700/50">
              <p className="text-zinc-500 text-xs uppercase tracking-wider mb-2">Projected Impact</p>
              <p className="text-zinc-200 text-sm">New Balance: <span className="font-mono">${(canBuy ? afterBuyBalance : canSell ? afterSellBalance : balance).toFixed(2)}</span></p>
              <p className="text-zinc-200 text-sm mt-1">New {symbol} Weight: <span className="font-mono">{(canBuy ? newWeightBuy : newWeightSell).toFixed(1)}%</span></p>
            </div>
          </>
        )}

        <div className="flex flex-col gap-3 pt-2">
          <SwipeToBuy onConfirm={handleBuy} disabled={!canExecute || loading} label="Confirm Purchase" />
          <Button variant="destructive" className="w-full" onClick={handleSell} disabled={!canExecute || loading}>
            <TrendingDown size={20} /> Sell
          </Button>
        </div>

        {openLimitOrders.length > 0 && (
          <div className="pt-2 border-t border-zinc-800">
            <p className="text-zinc-500 text-xs uppercase mb-2">Open Limit Orders</p>
            {openLimitOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-zinc-300">{o.type} {o.shares} @ ${o.limitPrice?.toFixed(2)}</span>
                <Button variant="ghost" size="sm" onClick={() => cancelLimitOrder(o.id)}>Cancel</Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

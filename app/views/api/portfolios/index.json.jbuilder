require_relative '../shared/stock_parser'
require_relative '../shared/news_api'

portfolio_graph = current_user.portfolio_value

json.cashAvailable number_to_currency(current_user.cash_available)
json.portfolioGraph portfolio_graph

json.stocks do
    stock_share_summary = @portfolio.group(:symbol).select('symbol, SUM(num_shares)').having('SUM(num_shares) > ?', 0)

    stocks = Stock.where(symbol: stock_share_summary.map(&:symbol)).index_by(&:symbol)
    charts = Stock.daily_charts(stocks.values)

    stock_share_summary.each do |summary|
        stock = stocks[summary.symbol]
        graph = charts.fetch(stock.id, [])
        prices = stock.latest_prices
        price = prices&.dig(:price)
        previous_price = prices&.dig(:previous_price).to_f
        percentage_change = previous_price.zero? ? 0 : (price - previous_price) / previous_price * 100

        json.set! summary.symbol do
            json.extract! summary, :symbol
            json.sum summary.sum.round(2)
            json.chart graph
            json.percentageChange percentage_change.round 2
            json.price price
        end
    end
end

json.portfolioValue portfolio_graph.last[:vw]


require_relative '../shared/stock_parser'
require_relative '../shared/news_api'

portfolio_graph = current_user.portfolio_value

json.cashAvailable number_to_currency(current_user.cash_available)
json.portfolioGraph portfolio_graph

json.stocks do
    stock_share_summary = @portfolio.group(:symbol).select('symbol, SUM(num_shares)').having('SUM(num_shares) > ?', 0)

    stock_share_summary.each do |summary|
        stock = Stock.find_by_symbol(summary.symbol)
        quote = stock.cached_quote
        graph = quote ? quote.construct_stock_daily_graph : []
        price = graph.dig(-1, :vw)
        previous_price = graph.dig(-2, :vw).to_f
        percentage_change = previous_price.zero? ? 0 : (price.to_f - previous_price) / previous_price * 100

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


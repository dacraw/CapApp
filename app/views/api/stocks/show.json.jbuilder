require 'net/http'
require 'uri'
require 'json'

json.set! @stock.symbol do
    json.symbol @stock.symbol

    json.chart @stock.daily_chart(days: Stock::RANGE_CHART_DAYS)

    current_price = @prices[:price]
    previous_price = @prices[:previous_price]

    json.price current_price
    # set the dollar and percentage change for the day based on current price
    # using last price of the chart for current price
    json.dollarChange current_price - previous_price

    percentage_change = ((current_price - previous_price) / previous_price * 100).round(2)
    json.percentageChange percentage_change

    news = @stock.cached_company_news
    json.news news.data
    json.newsRateLimited news.rate_limited
    
    about = JSON.parse(@stock.cached_company_about.data)
    json.about about
end
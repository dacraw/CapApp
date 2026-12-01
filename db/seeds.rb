# Seeds the stock list and the demo account.
# Runs on every Render deploy (bin/render-build.sh), so it must be idempotent:
# it only creates what is missing and never touches existing data.

STOCKS = {
    "MSFT" => "Microsoft",
    "AAPL" => "Apple",
    "AMZN" => "Amazon",
    "META" => "Facebook",
    "GOOG" => "Google",
    "JNJ" => "Johnson & Johnson",
    "JPM" => "JPMorgan Chase",
    "V" => "Visa",
    "PG" => "Proctor & Gamble",
    "UNH" => "UnitedHealth",
    "INTC" => "Intel",
    "HD" => "Home Depot",
    "MA" => "Mastercard",
    "VZ" => "Verizon",
    "T" => "AT&T",
    "DIS" => "Disney",
    "BAC" => "Bank of America",
    "NVDA" => "NVIDIA",
    "XOM" => "Exxon Mobil",
    "MRK" => "Merck",
    "PFE" => "Pfizer",
    "CSCO" => "Cisco",
    "CMCSA" => "Comcast",
    "ADBE" => "Adobe",
    "KO" => "Coca-Cola",
    "CVX" => "Chevron",
    "NFLX" => "Netflix",
    "PYPL" => "Paypal",
    "WMT" => "Walmart",
    "ABBV" => "AbbVie",
    "ABT" => "Abbott",
    "CRM" => "Salesforce",
    "MCD" => "McDonald's",
    "BMY" => "Bristol-Meyers Squibb",
    "TMO" => "Thermo Fisher Scientific",
    "COST" => "Costco",
    "AMGN" => "Amgen",
    "MDT" => "Medtronic",
    "ACN" => "Accenture",
    "LLY" => "Eli Lilly",
    "NKE" => "Nike",
    "NEE" => "NextEra Energy",
    "AVGO" => "Broadcom",
    "UNP" => "Union Pacific",
    "C" => "Citigroup",
    "TXN" => "Texas Instruments",
    "PM" => "Phillip Morris",
    "TSLA" => "Tesla",
}.freeze

STOCKS.each do |symbol, company|
    Stock.find_or_create_by!(symbol: symbol) { |stock| stock.company = company }
end

unless User.exists?(username: "demo@demo.demo")
    demo = User.create!(username: "demo@demo.demo", password: "password", fname: "demo", lname: "demo", cash_available: 10_000.00)

    { "MSFT" => 12.5, "AAPL" => 78.2, "GOOG" => 182.7, "META" => 815 }.each do |symbol, shares|
        Portfolio.create!(user_id: demo.id, symbol: symbol, num_shares: shares)
    end
end

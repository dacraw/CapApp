namespace :prices do
  desc "Fetch daily prices for all stocks from Alpaca (usage: bin/rails 'prices:refresh[DAYS]', default 45)"
  task :refresh, [:days] => :environment do |_task, args|
    days = (args[:days] || DailyPrice::DEFAULT_REFRESH_DAYS).to_i
    count = DailyPrice.refresh!(days: days)
    latest = DailyPrice.maximum(:date)
    puts "Upserted #{count} daily prices for the last #{days} days (latest trading day: #{latest || 'none'})"
  end
end

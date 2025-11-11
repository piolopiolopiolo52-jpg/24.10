db.weather.drop()

db.weather.insertMany([
  { city: "Алматы", month: "Январь", temperature: -5 },
  { city: "Алматы", month: "Март", temperature: 7 },
  { city: "Алматы", month: "Июль", temperature: 28 },
  { city: "Астана", month: "Январь", temperature: -15 },
  { city: "Астана", month: "Июль", temperature: 26 },
  { city: "Астана", month: "Октябрь", temperature: 10 }
])

print("\n1️⃣ Средняя температура по каждому городу:")

db.weather.aggregate([
  {
    $group: {
      _id: "$city",
      avgTemp: { $avg: "$temperature" }
    }
  },
  {
    $project: {
      _id: 0,
      city: "$_id",
      avgTemp: { $round: ["$avgTemp", 1] }
    }
  }
]).forEach(printjson)

print("\n2️⃣ Месяц с самой высокой температурой:")

db.weather.aggregate([
  { $sort: { temperature: -1 } },
  { $limit: 1 },
  {
    $project: {
      _id: 0,
      city: 1,
      month: 1,
      temperature: 1
    }
  }
]).forEach(printjson)

print("\n3️⃣ Добавляем поле 'season' в зависимости от месяца:")

db.weather.updateMany(
  {},
  [
    {
      $set: {
        season: {
          $switch: {
            branches: [
              { case: { $in: ["$month", ["Декабрь", "Январь", "Февраль"]] }, then: "Зима" },
              { case: { $in: ["$month", ["Март", "Апрель", "Май"]] }, then: "Весна" },
              { case: { $in: ["$month", ["Июнь", "Июль", "Август"]] }, then: "Лето" },
              { case: { $in: ["$month", ["Сентябрь", "Октябрь", "Ноябрь"]] }, then: "Осень" }
            ],
            default: "Неизвестно"
          }
        }
      }
    }
  ]
)

print("✅ Поле 'season' добавлено каждому документу.")

print("\n📋 Итоговая коллекция weather:")
db.weather.find({}, { _id: 0 }).forEach(printjson)

import Foundation

/// The little the widgets are allowed to know: when each streak started and its goals.
/// Habit names are left out of the file unless the person turned them on in Settings.
struct WidgetHabit: Codable, Equatable, Sendable {
    struct Goal: Codable, Equatable, Sendable {
        var seconds: Double
        var title: String
    }

    var id: String
    var name: String?
    var start: Date
    var goals: [Goal]   // shortest first
}

enum WidgetData {
    static let day: Double = 86_400

    fileprivate static let folder = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: "group.com.carloshalabe.exhabit")
    private static let url = folder?.appending(path: "widgets.json")

    static func read() -> [WidgetHabit] {
        guard let url, let data = try? Data(contentsOf: url) else { return [] }
        return (try? JSONDecoder().decode([WidgetHabit].self, from: data)) ?? []
    }

    /// Returns true when the file changed, so the widgets need redrawing.
    static func update(from saved: [String: String]) -> Bool {
        let newLanguage = Words.choose(saved["ledger.lang"])
        let habits = habits(from: saved)
        guard let url, habits != read(), let data = try? JSONEncoder().encode(habits) else { return newLanguage }
        // Lock Screen widgets have to read it while the iPhone is locked.
        return (try? data.write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])) != nil || newLanguage
    }

    static func habits(from saved: [String: String]) -> [WidgetHabit] {
        guard let text = saved["ledger.v1"],
              let ledger = try? JSONSerialization.jsonObject(with: Data(text.utf8)) as? [String: Any],
              let habits = ledger["habits"] as? [[String: Any]] else { return [] }
        let showNames = saved["ledger.widgetNames"] == "1"
        return habits.compactMap { habit in
            guard habit["archived"] as? Bool != true, let id = habit["id"] as? String,
                  let created = habit["createdAt"] as? Double else { return nil }
            // Same rule as streakStart() in app.js.
            let start = max(habit["lastRelapseAt"] as? Double ?? 0, created)
            let own = (habit["customMilestones"] as? [[String: Any]] ?? []).compactMap { goal -> WidgetHabit.Goal? in
                guard let days = goal["days"] as? Double, days > 0 else { return nil }
                let label = showNames ? goal["label"] as? String ?? "" : ""
                return .init(seconds: days * day, title: label)   // no title: Words names it by its days
            }
            return WidgetHabit(id: id, name: showNames ? habit["name"] as? String : nil,
                               start: Date(timeIntervalSince1970: start / 1000),
                               goals: (standardGoals + own).sorted { $0.seconds < $1.seconds })
        }
    }

    /// MILESTONES in app.js.
    static let standardGoals: [WidgetHabit.Goal] = [
        (1, "1 day"), (3, "3 days"), (7, "1 week"), (14, "2 weeks"),
        (30, "1 month"), (91, "3 months"), (182, "6 months"), (365, "1 year")
    ].map { .init(seconds: $0.0 * day, title: $0.1) }
}

/// A streak at one moment, worded like the app's Home cards.
struct Streak {
    let value: Int
    let unit: String
    let days: Int
    let today: Double          // how much of the current day has passed, 0...1
    let goal: String?
    let progress: Double

    init(_ habit: WidgetHabit, at date: Date) {
        let passed = max(0, date.timeIntervalSince(habit.start))
        days = Int(passed / WidgetData.day)
        today = passed / WidgetData.day - Double(days)
        let (count, word) = days >= 1 ? (days, "day") : passed >= 3600 ? (Int(passed / 3600), "hour") : (Int(passed / 60), "minute")
        value = count
        unit = Words.unit(word, count)
        let next = habit.goals.first { $0.seconds > passed }
        let previous = habit.goals.last { $0.seconds <= passed }?.seconds ?? 0
        goal = next.map(Words.goal)
        progress = next.map { min(1, max(0, (passed - previous) / ($0.seconds - previous))) } ?? 1
    }
}

/// The few words on the widgets, in the language chosen in the app's Settings, or else the iPhone's.
/// The Add Widget menu is iOS's own, so its texts are in Localizable.strings instead.
enum Words {
    private static let file = WidgetData.folder?.appending(path: "language.txt")
    private static var chosen: String? { file.flatMap { try? String(contentsOf: $0, encoding: .utf8) }.flatMap { $0.isEmpty ? nil : $0 } }

    static var spanish: Bool { (chosen ?? Bundle.main.preferredLocalizations.first ?? "en").hasPrefix("es") }

    /// Returns true when the choice changed.
    static func choose(_ language: String?) -> Bool {
        guard let file, language != chosen else { return false }
        return (try? Data((language ?? "").utf8).write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])) != nil
    }

    static func pick(_ english: String, _ spanish: String) -> String { self.spanish ? spanish : english }

    static func unit(_ word: String, _ count: Int) -> String {
        let spanish = ["day": "día", "hour": "hora", "minute": "minuto"]
        return pick(word, spanish[word] ?? word) + (count == 1 ? "" : "s")
    }

    static func goal(_ goal: WidgetHabit.Goal) -> String {
        let days = Int(goal.seconds / WidgetData.day)
        let standard = [1: "1 día", 3: "3 días", 7: "1 semana", 14: "2 semanas", 30: "1 mes", 91: "3 meses", 182: "6 meses", 365: "1 año"]
        if let own = standard[days], WidgetData.standardGoals.contains(goal) { return pick(goal.title, own) }
        return goal.title.isEmpty ? "\(days.formatted()) \(unit("day", days))" : goal.title
    }
}

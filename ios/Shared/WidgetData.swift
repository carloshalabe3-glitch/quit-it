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

    private static var url: URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: "group.com.carloshalabe.exhabit")?
            .appending(path: "widgets.json")
    }

    static func read() -> [WidgetHabit] {
        guard let url, let data = try? Data(contentsOf: url) else { return [] }
        return (try? JSONDecoder().decode([WidgetHabit].self, from: data)) ?? []
    }

    /// Returns true when the file changed, so the widgets need redrawing.
    static func update(from saved: [String: String]) -> Bool {
        let habits = habits(from: saved)
        guard let url, habits != read(), let data = try? JSONEncoder().encode(habits) else { return false }
        // Lock Screen widgets have to read it while the iPhone is locked.
        return (try? data.write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])) != nil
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
                return .init(seconds: days * day, title: label.isEmpty ? (days == 1 ? "1 day" : "\(days.formatted()) days") : label)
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
        unit = count == 1 ? word : word + "s"
        let next = habit.goals.first { $0.seconds > passed }
        let previous = habit.goals.last { $0.seconds <= passed }?.seconds ?? 0
        goal = next?.title
        progress = next.map { min(1, max(0, (passed - previous) / ($0.seconds - previous))) } ?? 1
    }
}

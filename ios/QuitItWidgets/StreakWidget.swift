import SwiftUI
import WidgetKit

@main
struct StreakWidget: Widget {
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: "Streak", intent: ChooseHabit.self, provider: StreakProvider()) { entry in
            StreakView(entry: entry)
        }
        .configurationDisplayName("Streak")
        .description("Your count, without opening the app.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

struct StreakEntry: TimelineEntry {
    let date: Date
    let habit: WidgetHabit?
    var message = Words.pick("Open Ex Habit", "Abre Ex Habit")
}

struct StreakProvider: AppIntentTimelineProvider {
    private var sample: WidgetHabit {
        WidgetHabit(id: "sample", name: nil, start: .now - 23.4 * WidgetData.day, goals: WidgetData.standardGoals)
    }

    func placeholder(in context: Context) -> StreakEntry { StreakEntry(date: .now, habit: sample) }

    func snapshot(for choice: ChooseHabit, in context: Context) async -> StreakEntry {
        let entry = entry(for: choice)
        return context.isPreview && entry.habit == nil ? placeholder(in: context) : entry
    }

    func timeline(for choice: ChooseHabit, in context: Context) async -> Timeline<StreakEntry> {
        let now = entry(for: choice)
        guard let habit = now.habit else { return Timeline(entries: [now], policy: .after(.now + 3600)) }

        // Redraw exactly when the number changes: each minute, then each hour, then a few times a day.
        var entries = [now]
        var passed = max(0, now.date.timeIntervalSince(habit.start))
        while entries.count < 60 {
            let step: Double = passed < 3600 ? 60 : passed < WidgetData.day ? 3600 : WidgetData.day / 8
            passed = ((passed / step).rounded(.down) + 1) * step
            entries.append(StreakEntry(date: habit.start + passed, habit: habit))
        }
        return Timeline(entries: entries, policy: .atEnd)
    }

    private func entry(for choice: ChooseHabit) -> StreakEntry {
        let habits = WidgetData.read()
        guard let chosen = choice.habit else { return StreakEntry(date: .now, habit: habits.first) }
        return StreakEntry(date: .now, habit: habits.first { $0.id == chosen.id }, message: habits.isEmpty ? Words.pick("Open Ex Habit", "Abre Ex Habit") : Words.pick("Pick a habit", "Elige un hábito"))
    }
}

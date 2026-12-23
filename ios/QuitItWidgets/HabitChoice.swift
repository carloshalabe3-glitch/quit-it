import AppIntents
import WidgetKit

struct HabitChoice: AppEntity {
    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Habit"
    static let defaultQuery = HabitChoiceQuery()

    let id: String
    let title: String
    let detail: String

    var displayRepresentation: DisplayRepresentation { DisplayRepresentation(title: "\(title)", subtitle: "\(detail)") }
}

struct HabitChoiceQuery: EntityQuery {
    func suggestedEntities() async throws -> [HabitChoice] {
        WidgetData.read().enumerated().map { index, habit in
            let streak = Streak(habit, at: .now)
            return HabitChoice(id: habit.id, title: habit.name ?? Words.pick("Habit", "Hábito") + " \(index + 1)", detail: "\(streak.value) \(streak.unit)")
        }
    }

    func defaultResult() async -> HabitChoice? { try? await suggestedEntities().first }

    // A deleted or archived habit stays chosen, so its widget asks for a new one
    // instead of quietly counting a different habit.
    func entities(for identifiers: [String]) async throws -> [HabitChoice] {
        let current = try await suggestedEntities()
        return identifiers.map { id in
            current.first { $0.id == id } ?? HabitChoice(id: id, title: Words.pick("Removed habit", "Hábito eliminado"), detail: Words.pick("Pick another one", "Elige otro"))
        }
    }
}

struct ChooseHabit: WidgetConfigurationIntent {
    static let title: LocalizedStringResource = "Choose habit"
    static let description = IntentDescription("Pick the habit this widget counts.")

    @Parameter(title: "Habit") var habit: HabitChoice?
}

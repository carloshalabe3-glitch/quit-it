import SwiftUI
import WidgetKit

struct StreakView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.widgetRenderingMode) private var rendering
    @Environment(\.colorScheme) private var scheme
    let entry: StreakEntry

    private var ink: Ink { Ink(dark: scheme == .dark, fullColor: rendering == .fullColor) }

    var body: some View {
        Group {
            if let habit = entry.habit {
                let streak = Streak(habit, at: entry.date)
                content(habit, streak)
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel(spoken(habit, streak))
            } else {
                Text(entry.message).font(.system(.footnote, weight: .medium)).multilineTextAlignment(.center)
            }
        }
        .foregroundStyle(ink.main)
        .containerBackground(for: .widget) { family == .systemSmall || family == .systemMedium ? ink.card : Color.clear }
    }

    @ViewBuilder private func content(_ habit: WidgetHabit, _ streak: Streak) -> some View {
        switch family {
        case .accessoryInline:
            Text(verbatim: clean(streak))
        case .accessoryCircular:
            Gauge(value: streak.progress) { EmptyView() } currentValueLabel: {
                VStack(spacing: -2) {
                    number(streak, size: 21)
                    Text(streak.unit).font(.system(size: 9, weight: .medium))
                }
            }
            .gaugeStyle(.accessoryCircularCapacity)
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 3) {
                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    number(streak, size: 27)
                    Text(streak.unit).font(.system(.footnote, weight: .medium))
                    Spacer(minLength: 6)
                    if habit.name != nil { goal(streak, size: 12) }
                }
                bar(streak, height: 5)
                if let name = habit.name { Text(name).font(.system(size: 12, weight: .medium)).lineLimit(1).privacySensitive() }
                else { goal(streak, size: 12) }
            }
        case .systemMedium:
            VStack(alignment: .leading, spacing: 0) {
                HStack(alignment: .bottom, spacing: 18) {
                    VStack(alignment: .leading, spacing: 0) {
                        name(habit)
                        Spacer(minLength: 4)
                        figure(streak, size: 68)
                    }
                    .layoutPriority(1)
                    Spacer(minLength: 0)
                    if streak.days > 0 {
                        TallyView(days: streak.days, today: streak.today, ink: ink.main, live: ink.accent, ghost: ink.track)
                            .frame(maxWidth: 128, maxHeight: 72)
                            .padding(.bottom, 12)   // sits on the number's baseline
                    }
                }
                Spacer(minLength: 8)
                HStack(spacing: 12) { bar(streak, height: 6); goal(streak, size: 13).fixedSize() }
            }
        default:
            VStack(alignment: .leading, spacing: 0) {
                name(habit)
                Spacer(minLength: 2)
                figure(streak, size: 62)
                Spacer(minLength: 6)
                bar(streak, height: 6)
                goal(streak, size: 13).padding(.top, 7)
            }
        }
    }

    // The habit's name, or just the app's mark while names are private.
    @ViewBuilder private func name(_ habit: WidgetHabit) -> some View {
        if let name = habit.name {
            Text(name).font(.system(size: 14, weight: .semibold)).foregroundStyle(ink.soft).lineLimit(1).privacySensitive()
        } else {
            TallyView.Strokes(range: 0..<5, grid: .init(strokes: 5, size: CGSize(width: 110, height: 20)))
                .stroke(ink.soft, style: StrokeStyle(lineWidth: 1.8, lineCap: .round))
                .frame(width: 20, height: 17)
        }
    }

    private func figure(_ streak: Streak, size: CGFloat) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 5) {
            number(streak, size: size)
            Text(streak.unit).font(.system(size: 15)).foregroundStyle(ink.soft).fixedSize()
        }
    }

    private func number(_ streak: Streak, size: CGFloat) -> some View {
        Text(streak.value, format: .number.grouping(.never))
            .font(.system(size: size, weight: .bold, design: .serif))
            .lineLimit(1)
            .minimumScaleFactor(0.4)
    }

    private func bar(_ streak: Streak, height: CGFloat) -> some View {
        GeometryReader { space in
            Capsule().fill(ink.track)
            Capsule().fill(ink.accent).frame(width: max(height, space.size.width * streak.progress)).widgetAccentable()
        }
        .frame(height: height)
    }

    private func goal(_ streak: Streak, size: CGFloat) -> some View {
        Label(streak.goal ?? Words.pick("All reached", "Todas cumplidas"), systemImage: "flag")
            .labelStyle(TightLabel())
            .font(.system(size: size, weight: .medium))
            .foregroundStyle(ink.soft)
            .lineLimit(1)
    }

    private func clean(_ streak: Streak) -> String {
        "\(streak.value) \(streak.unit) " + Words.pick("clean", "sin recaer")
    }

    private func spoken(_ habit: WidgetHabit, _ streak: Streak) -> String {
        let count = clean(streak) + ". " + (streak.goal.map { Words.pick("Next goal \($0).", "Próxima meta: \($0).") } ?? Words.pick("Every goal reached.", "Todas las metas cumplidas."))
        return habit.name.map { "\($0), \(count)" } ?? count
    }
}

private struct TightLabel: LabelStyle {
    func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 4) { configuration.icon.imageScale(.small); configuration.title }
    }
}

/// Paper and ink, from style.css. Tinted and Lock Screen widgets only keep opacity, so they use that instead.
private struct Ink {
    let dark: Bool
    let fullColor: Bool

    var main: Color { fullColor ? hex(dark ? 0xEFEAE0 : 0x1A1A1A) : .primary }
    var soft: Color { fullColor ? hex(dark ? 0xB4AEA1 : 0x5A574E) : .primary.opacity(0.75) }
    var track: Color { fullColor ? hex(dark ? 0x5E5850 : 0xE4DFD1) : .primary.opacity(0.25) }
    var card: Color { hex(dark ? 0x211F1C : 0xFFFDF8) }
    var accent: Color { fullColor ? hex(0xE8B923) : .primary }

    private func hex(_ value: Int) -> Color {
        Color(red: Double(value >> 16 & 255) / 255, green: Double(value >> 8 & 255) / 255, blue: Double(value & 255) / 255)
    }
}

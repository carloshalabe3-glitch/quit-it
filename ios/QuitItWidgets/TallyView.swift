import SwiftUI

/// The hand-drawn tally from the app (tallyStroke in app.js), one stroke per day.
struct TallyView: View {
    let days: Int
    let today: Double
    var ink: Color
    var live: Color
    var ghost: Color

    var body: some View {
        GeometryReader { space in
            let grid = Grid(strokes: days + 1, size: space.size)
            let line = StrokeStyle(lineWidth: max(0.9, 3.6 * grid.unit), lineCap: .round)
            ZStack {
                Strokes(range: 0..<days, grid: grid).stroke(ink, style: line)
                Strokes(range: days..<days + 1, grid: grid).stroke(ghost, style: line)
                Strokes(range: days..<days + 1, grid: grid).trim(from: 0, to: today).stroke(live, style: line)
            }
            .frame(width: grid.used.width, height: grid.used.height)
            .frame(width: space.size.width, height: space.size.height, alignment: .bottomTrailing)
        }
        .accessibilityHidden(true)
    }

    struct Grid {
        var perRow = 5
        var pitch: CGFloat = 1
        var unit: CGFloat { pitch / 44 }
        var used = CGSize.zero

        /// The biggest marks that still fit the space.
        init(strokes: Int, size: CGSize) {
            let bundles = (strokes + 4) / 5
            for choice in [5, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50] {
                perRow = choice
                pitch = size.width / CGFloat(choice)
                let rows = CGFloat((bundles + choice - 1) / choice)
                used = CGSize(width: CGFloat(min(bundles, choice)) * pitch, height: (rows * 42 - 9) * unit)
                if used.height <= size.height { break }
            }
        }
    }

    struct Strokes: Shape {
        let range: Range<Int>
        let grid: Grid

        func path(in rect: CGRect) -> Path {
            Path { path in
                let u = grid.unit
                for i in range {
                    let bundle = i / 5, k = i % 5
                    let x0 = CGFloat(bundle % grid.perRow) * grid.pitch + 5 * u
                    let y0 = CGFloat(bundle / grid.perRow) * 42 * u + 2.5 * u
                    if k < 4 {
                        let x = x0 + CGFloat(k) * 8 * u
                        path.move(to: CGPoint(x: x + noise(i, 1) * 0.7 * u, y: y0 + noise(i, 2) * 1.2 * u))
                        path.addLine(to: CGPoint(x: x + noise(i, 3) * 0.7 * u, y: y0 + (28 + noise(i, 4) * 1.2) * u))
                    } else {
                        path.move(to: CGPoint(x: x0 - 5 * u, y: y0 + (23 + noise(i, 5) * 1.5) * u))
                        path.addLine(to: CGPoint(x: x0 + 29 * u, y: y0 + (5 + noise(i, 6) * 1.5) * u))
                    }
                }
            }
        }

        private func noise(_ i: Int, _ salt: Double) -> CGFloat {
            let x = sin(Double(i) * 12.9898 + salt * 78.233) * 43758.5453
            return CGFloat((x - x.rounded(.down)) * 2 - 1)
        }
    }
}

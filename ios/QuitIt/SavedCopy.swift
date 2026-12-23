import Foundation

/// The app's own copy of the saved data, encrypted by iOS while the iPhone is locked.
/// Same keys and text as the web app's storage, so backups work both ways.
struct SavedCopy {
    private let url: URL

    init() {
        let folder = URL.applicationSupportDirectory
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        url = folder.appending(path: "ledger.json")
    }

    func read() -> [String: String] {
        guard let data = try? Data(contentsOf: url) else { return [:] }
        return (try? JSONDecoder().decode([String: String].self, from: data)) ?? [:]
    }

    func write(_ values: [String: String]) {
        guard let data = try? JSONEncoder().encode(values) else { return }
        try? data.write(to: url, options: [.atomic, .completeFileProtection])
    }
}

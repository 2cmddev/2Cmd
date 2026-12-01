// After a pause, macOS starts over with the next sentence, and its final result has only the last one.
// So each finished sentence is kept by its start time. A later result that starts at the same time or
// earlier covers the same speech again, so it replaces what it covers instead of repeating it.
struct Transcript {
  private var sentences: [(start: Double, text: String)] = []

  mutating func add(_ text: String, start: Double) {
    if text.isEmpty { return }
    sentences.removeAll { $0.start >= start - 0.01 }
    sentences.append((start, text))
  }

  /// Puts a space only between text that uses spaces, so not between Chinese or Japanese sentences.
  var text: String {
    sentences.reduce(into: "") { result, sentence in
      let wide = { (c: Character?) in (c?.unicodeScalars.first?.value ?? 0) >= 0x2E80 }
      if !result.isEmpty, !wide(result.last), !wide(sentence.text.first) { result += " " }
      result += sentence.text
    }
  }
}

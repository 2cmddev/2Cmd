// Checks Transcript.swift without speech recognition or a permission prompt. tests/dsh.test.js runs it on a Mac.
@main struct Test {
  static func join(_ sentences: (Double, String)...) -> String {
    var transcript = Transcript()
    for (start, text) in sentences { transcript.add(text, start: start) }
    return transcript.text
  }

  static func main() {
    precondition(join() == "")
    precondition(join((0.15, "第一句。"), (5.04, "第二句。")) == "第一句。第二句。", "a pause keeps the first sentence")
    precondition(join((0.15, "第一句。"), (0.15, "第一句。第二句。")) == "第一句。第二句。", "a result for everything does not repeat it")
    precondition(join((0.15, "one"), (5, "two"), (5, "two!")) == "one two!", "a repeated last sentence is replaced")
    precondition(join((0.15, "第一句。"), (9, "")) == "第一句。", "an empty last result keeps the rest")
    print("ok")
  }
}

import SwiftUI

struct FlowLayout<Content: View>: View {
    @ViewBuilder let content: Content

    private struct Row: Identifiable {
        let id = UUID()
        var items: [CGSize] = []
    }

    var body: some View {
        GeometryReader { geometry in
            self.generateContent(in: geometry)
        }
        .frame(minHeight: 44)
    }

    private func generateContent(in geometry: GeometryProxy) -> some View {
        var width = CGFloat.zero
        var height = CGFloat.zero

        return ZStack(alignment: .topLeading) {
            content
                .padding(4)
                .alignmentGuide(.leading) { dimension in
                    if (abs(width - dimension.width) > geometry.size.width) {
                        width = 0
                        height -= dimension.height
                    }
                    let result = width
                    width -= dimension.width
                    return result
                }
                .alignmentGuide(.top) { dimension in
                    let result = height
                    height -= dimension.height
                    return result
                }
        }
    }
}


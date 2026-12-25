// Usage: swift make-image.swift thumb|photo INPUT OUTPUT.jpg
// thumb: center-cropped 1200x675. photo: at most 1600px on the long side.
// Redraws the picture, so location and other camera metadata are not copied.
import Foundation
import ImageIO
import CoreGraphics
func fail(_ m: String) -> Never { FileHandle.standardError.write((m + "\n").data(using: .utf8)!); exit(1) }
let a = CommandLine.arguments
guard a.count == 4, ["thumb", "photo"].contains(a[1]) else { fail("usage: thumb|photo INPUT OUTPUT.jpg") }
guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, nil) else { fail("cannot read " + a[2]) }
let opts: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true,
  kCGImageSourceCreateThumbnailWithTransform: true, kCGImageSourceThumbnailMaxPixelSize: a[1] == "thumb" ? 4000 : 1600]
guard let img = CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary) else { fail("cannot decode " + a[2]) }
let iw = Double(img.width), ih = Double(img.height)
let w = a[1] == "thumb" ? 1200.0 : iw, h = a[1] == "thumb" ? 675.0 : ih
let k = max(w / iw, h / ih)
let ctx = CGContext(data: nil, width: Int(w), height: Int(h), bitsPerComponent: 8, bytesPerRow: 0,
  space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1)); ctx.fill(CGRect(x: 0, y: 0, width: w, height: h))
ctx.interpolationQuality = .high
ctx.draw(img, in: CGRect(x: (w - iw * k) / 2, y: (h - ih * k) / 2, width: iw * k, height: ih * k))
guard let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[3]) as CFURL, "public.jpeg" as CFString, 1, nil) else { fail("cannot write " + a[3]) }
CGImageDestinationAddImage(d, ctx.makeImage()!, [kCGImageDestinationLossyCompressionQuality: 0.85] as CFDictionary)
if !CGImageDestinationFinalize(d) { fail("cannot write " + a[3]) }
print("\(a[3]) \(Int(w))x\(Int(h))")

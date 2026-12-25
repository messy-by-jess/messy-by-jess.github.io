// Usage: swift cutout.swift INPUT OUTPUT.png
// Removes the background on this Mac (macOS 14 or later), then centers the subject
// on a transparent 1200x675 picture. Camera metadata is not copied.
import Foundation
import Vision
import CoreImage
import ImageIO
func fail(_ m: String) -> Never { FileHandle.standardError.write((m + "\n").data(using: .utf8)!); exit(1) }
let a = CommandLine.arguments
guard a.count == 3 else { fail("usage: INPUT OUTPUT.png") }
let opts: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true,
  kCGImageSourceCreateThumbnailWithTransform: true, kCGImageSourceThumbnailMaxPixelSize: 3000]
guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil),
  let img = CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary) else { fail("cannot read " + a[1]) }
let req = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(cgImage: img)
do {
  try handler.perform([req])
  guard let r = req.results?.first, !r.allInstances.isEmpty else { fail("no clear subject found; try another photo") }
  let buf = try r.generateMaskedImage(ofInstances: r.allInstances, from: handler, croppedToInstancesExtent: true)
  let ci = CIImage(cvPixelBuffer: buf)
  guard let cut = CIContext().createCGImage(ci, from: ci.extent) else { fail("cannot render the cutout") }
  let W = 1200.0, H = 675.0, pad = 24.0
  let k = min((W - 2 * pad) / Double(cut.width), (H - 2 * pad) / Double(cut.height))
  let w = Double(cut.width) * k, h = Double(cut.height) * k
  let ctx = CGContext(data: nil, width: Int(W), height: Int(H), bitsPerComponent: 8, bytesPerRow: 0,
    space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  ctx.interpolationQuality = .high
  ctx.draw(cut, in: CGRect(x: (W - w) / 2, y: (H - h) / 2, width: w, height: h))
  guard let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, "public.png" as CFString, 1, nil) else { fail("cannot write " + a[2]) }
  CGImageDestinationAddImage(d, ctx.makeImage()!, nil)
  if !CGImageDestinationFinalize(d) { fail("cannot write " + a[2]) }
  print("\(a[2]) 1200x675, \(r.allInstances.count) subject(s)")
} catch { fail("background removal failed: \(error.localizedDescription)") }

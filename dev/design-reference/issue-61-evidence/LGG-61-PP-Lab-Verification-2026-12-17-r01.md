# PP Lab active answer fields

The active wrapper retains a single 1px solid copper border even when empty and when the keyboard dock is dismissed. The inner input has no second border. The field label provides an underline when the browser identifies visible focus. The native Definition input uses the same wrapper. Inactive fields use the solid functional neutral border. The tutorial preview remains neutral, with copper on its letter strip. Dash styling remains reserved for read-only Expected and Reference fields.

A touch on one field at 390px could move the dock before the compatibility click and activate another field. The handler now consumes a retargeted compatibility click from the touch that opened the dock. A separate deliberate pointer action still works.

Chromium passed empty and long Greek entry, pointer tap, Tab, Next, keyboard dismissal, native English, and tutorial return in both appearances. Computed border colors, widths and geometry match the captured states. The existing Multiple Accents acceptance gate remains. Native iPhone layout, marked Greek rendering and VoiceOver still require separate verification.

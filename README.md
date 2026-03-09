# canopy/page-visibility

Page Visibility API wrapper for Canopy, providing a subscription-based interface for detecting when the page is visible or hidden.

## Overview

The Page Visibility API tells you when a user has navigated away from your page (switched tabs, minimized the browser, switched to another app on mobile). Use this to pause expensive operations like animations, polling, or video playback when the user is not viewing the page.

## Installation

```
canopy install canopy/page-visibility
```

## Quick Start

```canopy
import PageVisibility exposing (Visibility(..))

type Msg
    = VisibilityChanged Visibility

subscriptions : Model -> Sub Msg
subscriptions _ =
    PageVisibility.onChange VisibilityChanged

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        VisibilityChanged Visible ->
            ( { model | paused = False }, Cmd.none )

        VisibilityChanged Hidden ->
            ( { model | paused = True }, Cmd.none )
```

## API

### Types

- **`Visibility`** -- `Visible | Hidden` representing the page's visibility state.

### Subscriptions

- **`onChange : (Visibility -> msg) -> Sub msg`** -- Fires on every visibility transition.
- **`onVisible : msg -> Sub msg`** -- Fires only when the page becomes visible.
- **`onHidden : msg -> Sub msg`** -- Fires only when the page becomes hidden.

### Tasks

- **`getVisibility : Task Never Visibility`** -- Get the current visibility state (useful for initialization).
- **`isVisible : Task Never Bool`** -- Convenience check returning a Bool.

### Helpers

- **`visibilityToString : Visibility -> String`** -- Convert to `"visible"` or `"hidden"`.
- **`visibilityFromString : String -> Maybe Visibility`** -- Parse from a string.

## Filtering by Direction

Use `onVisible` or `onHidden` when you only care about one transition direction:

```canopy
subscriptions : Model -> Sub Msg
subscriptions _ =
    Sub.batch
        [ PageVisibility.onVisible ResumePolling
        , PageVisibility.onHidden PausePolling
        ]
```

## Initializing with Current State

The page may start hidden (opened in a background tab). Use `getVisibility` to check:

```canopy
init : ( Model, Cmd Msg )
init =
    ( { visibility = PageVisibility.Visible }
    , PageVisibility.getVisibility
        |> Task.perform GotVisibility
    )
```

## Reducing API Polling When Hidden

```canopy
subscriptions : Model -> Sub Msg
subscriptions model =
    Sub.batch
        [ PageVisibility.onChange VisibilityChanged
        , if model.isVisible then
            Time.every 5000 (\_ -> Poll)
          else
            Time.every 60000 (\_ -> Poll)
        ]
```

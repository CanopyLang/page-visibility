// Canopy Page Visibility FFI — document.visibilityState binding
//
// Imported in PageVisibility module via:
//   foreign import javascript "external/page-visibility.js" as PageVisibilityFFI


/**
 * Get the current document.visibilityState as a string.
 * Returns "visible" or "hidden".
 *
 * @canopy-type Task Never String
 * @name getVisibilityState
 */
var getVisibilityState = _Scheduler_binding(function(callback) {
	var state = 'visible';
	try {
		if (typeof document !== 'undefined' && document.visibilityState) {
			state = document.visibilityState;
		}
	} catch (e) {
		// Default to visible in non-browser environments
	}
	callback(_Scheduler_succeed(state));
});


/**
 * Register a visibilitychange event listener on document.
 * Calls sendToSelf with the new visibility state string whenever it changes.
 * Returns an opaque handle for later removal.
 *
 * @canopy-type (Json.Decode.Value -> a) -> Task Never Json.Decode.Value
 * @name onVisibilityChange
 */
var onVisibilityChange = function(sendToSelf) {
	return _Scheduler_binding(function(callback) {
		var listener = function() {
			var state = 'visible';
			try {
				if (typeof document !== 'undefined' && document.visibilityState) {
					state = document.visibilityState;
				}
			} catch (e) {
				// Default to visible
			}
			_Scheduler_rawSpawn(sendToSelf(
				_Json_wrap({ $: 'Change', a: state })
			));
		};

		try {
			if (typeof document !== 'undefined') {
				document.addEventListener('visibilitychange', listener);
			}
		} catch (e) {
			// Ignore in non-browser environments
		}

		var handle = { listener: listener };
		callback(_Scheduler_succeed(handle));
	});
};


/**
 * Remove a previously registered visibilitychange listener.
 *
 * @canopy-type Json.Decode.Value -> Task Never ()
 * @name removeVisibilityChangeListener
 */
var removeVisibilityChangeListener = function(handle) {
	return _Scheduler_binding(function(callback) {
		try {
			if (handle && handle.listener && typeof document !== 'undefined') {
				document.removeEventListener('visibilitychange', handle.listener);
			}
		} catch (e) {
			// Ignore cleanup errors
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
};


/**
 * Decode a self-message event value.
 *
 * @canopy-type Json.Decode.Decoder msg -> Json.Decode.Value -> Maybe msg
 * @name decodeSelfMsg
 */
var decodeSelfMsg = F2(function(decoder, value) {
	var result = _Json_runHelp(decoder, value);
	return _Result_isOk(result) ? _Maybe_Just(result.a) : _Maybe_Nothing;
});

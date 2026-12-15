(function() {
	// \0rolldown/runtime.js
	var __create = Object.create;
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __getProtoOf = Object.getPrototypeOf;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
			key = keys[i];
			if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
				get: ((k) => from[k]).bind(null, key),
				enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
			});
		}
		return to;
	};
	var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
		value: mod,
		enumerable: true
	}) : target, mod));
	var core_default = (/* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
		function deepFreeze(obj) {
			if (obj instanceof Map) obj.clear = obj.delete = obj.set = function() {
				throw new Error("map is read-only");
			};
			else if (obj instanceof Set) obj.add = obj.clear = obj.delete = function() {
				throw new Error("set is read-only");
			};
			Object.freeze(obj);
			Object.getOwnPropertyNames(obj).forEach((name) => {
				const prop = obj[name];
				const type = typeof prop;
				if ((type === "object" || type === "function") && !Object.isFrozen(prop)) deepFreeze(prop);
			});
			return obj;
		}
		/** @typedef {import('highlight.js').CallbackResponse} CallbackResponse */
		/** @typedef {import('highlight.js').CompiledMode} CompiledMode */
		/** @implements CallbackResponse */
		var Response = class {
			/**
			* @param {CompiledMode} mode
			*/
			constructor(mode) {
				if (mode.data === void 0) mode.data = {};
				this.data = mode.data;
				this.isMatchIgnored = false;
			}
			ignoreMatch() {
				this.isMatchIgnored = true;
			}
		};
		/**
		* @param {string} value
		* @returns {string}
		*/
		function escapeHTML(value) {
			return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
		}
		/**
		* performs a shallow merge of multiple objects into one
		*
		* @template T
		* @param {T} original
		* @param {Record<string,any>[]} objects
		* @returns {T} a single new object
		*/
		function inherit$1(original, ...objects) {
			/** @type Record<string,any> */
			const result = Object.create(null);
			for (const key in original) result[key] = original[key];
			objects.forEach(function(obj) {
				for (const key in obj) result[key] = obj[key];
			});
			return result;
		}
		/**
		* @typedef {object} Renderer
		* @property {(text: string) => void} addText
		* @property {(node: Node) => void} openNode
		* @property {(node: Node) => void} closeNode
		* @property {() => string} value
		*/
		/** @typedef {{scope?: string, language?: string, sublanguage?: boolean}} Node */
		/** @typedef {{walk: (r: Renderer) => void}} Tree */
		/** */
		var SPAN_CLOSE = "</span>";
		/**
		* Determines if a node needs to be wrapped in <span>
		*
		* @param {Node} node */
		var emitsWrappingTags = (node) => {
			return !!node.scope;
		};
		/**
		*
		* @param {string} name
		* @param {{prefix:string}} options
		*/
		var scopeToCSSClass = (name, { prefix }) => {
			if (name.startsWith("language:")) return name.replace("language:", "language-");
			if (name.includes(".")) {
				const pieces = name.split(".");
				return [`${prefix}${pieces.shift()}`, ...pieces.map((x, i) => `${x}${"_".repeat(i + 1)}`)].join(" ");
			}
			return `${prefix}${name}`;
		};
		/** @type {Renderer} */
		var HTMLRenderer = class {
			/**
			* Creates a new HTMLRenderer
			*
			* @param {Tree} parseTree - the parse tree (must support `walk` API)
			* @param {{classPrefix: string}} options
			*/
			constructor(parseTree, options) {
				this.buffer = "";
				this.classPrefix = options.classPrefix;
				parseTree.walk(this);
			}
			/**
			* Adds texts to the output stream
			*
			* @param {string} text */
			addText(text) {
				this.buffer += escapeHTML(text);
			}
			/**
			* Adds a node open to the output stream (if needed)
			*
			* @param {Node} node */
			openNode(node) {
				if (!emitsWrappingTags(node)) return;
				const className = scopeToCSSClass(node.scope, { prefix: this.classPrefix });
				this.span(className);
			}
			/**
			* Adds a node close to the output stream (if needed)
			*
			* @param {Node} node */
			closeNode(node) {
				if (!emitsWrappingTags(node)) return;
				this.buffer += SPAN_CLOSE;
			}
			/**
			* returns the accumulated buffer
			*/
			value() {
				return this.buffer;
			}
			/**
			* Builds a span element
			*
			* @param {string} className */
			span(className) {
				this.buffer += `<span class="${className}">`;
			}
		};
		/** @typedef {{scope?: string, language?: string, children: Node[]} | string} Node */
		/** @typedef {{scope?: string, language?: string, children: Node[]} } DataNode */
		/** @typedef {import('highlight.js').Emitter} Emitter */
		/**  */
		/** @returns {DataNode} */
		var newNode = (opts = {}) => {
			/** @type DataNode */
			const result = { children: [] };
			Object.assign(result, opts);
			return result;
		};
		var TokenTree = class TokenTree {
			constructor() {
				/** @type DataNode */
				this.rootNode = newNode();
				this.stack = [this.rootNode];
			}
			get top() {
				return this.stack[this.stack.length - 1];
			}
			get root() {
				return this.rootNode;
			}
			/** @param {Node} node */
			add(node) {
				this.top.children.push(node);
			}
			/** @param {string} scope */
			openNode(scope) {
				/** @type Node */
				const node = newNode({ scope });
				this.add(node);
				this.stack.push(node);
			}
			closeNode() {
				if (this.stack.length > 1) return this.stack.pop();
			}
			closeAllNodes() {
				while (this.closeNode());
			}
			toJSON() {
				return JSON.stringify(this.rootNode, null, 4);
			}
			/**
			* @typedef { import("./html_renderer").Renderer } Renderer
			* @param {Renderer} builder
			*/
			walk(builder) {
				return this.constructor._walk(builder, this.rootNode);
			}
			/**
			* @param {Renderer} builder
			* @param {Node} node
			*/
			static _walk(builder, node) {
				if (typeof node === "string") builder.addText(node);
				else if (node.children) {
					builder.openNode(node);
					node.children.forEach((child) => this._walk(builder, child));
					builder.closeNode(node);
				}
				return builder;
			}
			/**
			* @param {Node} node
			*/
			static _collapse(node) {
				if (typeof node === "string") return;
				if (!node.children) return;
				if (node.children.every((el) => typeof el === "string")) node.children = [node.children.join("")];
				else node.children.forEach((child) => {
					TokenTree._collapse(child);
				});
			}
		};
		/**
		Currently this is all private API, but this is the minimal API necessary
		that an Emitter must implement to fully support the parser.
		
		Minimal interface:
		
		- addText(text)
		- __addSublanguage(emitter, subLanguageName)
		- startScope(scope)
		- endScope()
		- finalize()
		- toHTML()
		
		*/
		/**
		* @implements {Emitter}
		*/
		var TokenTreeEmitter = class extends TokenTree {
			/**
			* @param {*} options
			*/
			constructor(options) {
				super();
				this.options = options;
			}
			/**
			* @param {string} text
			*/
			addText(text) {
				if (text === "") return;
				this.add(text);
			}
			/** @param {string} scope */
			startScope(scope) {
				this.openNode(scope);
			}
			endScope() {
				this.closeNode();
			}
			/**
			* @param {Emitter & {root: DataNode}} emitter
			* @param {string} name
			*/
			__addSublanguage(emitter, name) {
				/** @type DataNode */
				const node = emitter.root;
				if (name) node.scope = `language:${name}`;
				this.add(node);
			}
			toHTML() {
				return new HTMLRenderer(this, this.options).value();
			}
			finalize() {
				this.closeAllNodes();
				return true;
			}
		};
		/**
		* @param {string} value
		* @returns {RegExp}
		* */
		/**
		* @param {RegExp | string } re
		* @returns {string}
		*/
		function source(re) {
			if (!re) return null;
			if (typeof re === "string") return re;
			return re.source;
		}
		/**
		* @param {RegExp | string } re
		* @returns {string}
		*/
		function lookahead(re) {
			return concat("(?=", re, ")");
		}
		/**
		* @param {RegExp | string } re
		* @returns {string}
		*/
		function anyNumberOfTimes(re) {
			return concat("(?:", re, ")*");
		}
		/**
		* @param {RegExp | string } re
		* @returns {string}
		*/
		function optional(re) {
			return concat("(?:", re, ")?");
		}
		/**
		* @param {...(RegExp | string) } args
		* @returns {string}
		*/
		function concat(...args) {
			return args.map((x) => source(x)).join("");
		}
		/**
		* @param { Array<string | RegExp | Object> } args
		* @returns {object}
		*/
		function stripOptionsFromArgs(args) {
			const opts = args[args.length - 1];
			if (typeof opts === "object" && opts.constructor === Object) {
				args.splice(args.length - 1, 1);
				return opts;
			} else return {};
		}
		/** @typedef { {capture?: boolean} } RegexEitherOptions */
		/**
		* Any of the passed expresssions may match
		*
		* Creates a huge this | this | that | that match
		* @param {(RegExp | string)[] | [...(RegExp | string)[], RegexEitherOptions]} args
		* @returns {string}
		*/
		function either(...args) {
			return "(" + (stripOptionsFromArgs(args).capture ? "" : "?:") + args.map((x) => source(x)).join("|") + ")";
		}
		/**
		* @param {RegExp | string} re
		* @returns {number}
		*/
		function countMatchGroups(re) {
			return new RegExp(re.toString() + "|").exec("").length - 1;
		}
		/**
		* Does lexeme start with a regular expression match at the beginning
		* @param {RegExp} re
		* @param {string} lexeme
		*/
		function startsWith(re, lexeme) {
			const match = re && re.exec(lexeme);
			return match && match.index === 0;
		}
		var BACKREF_RE = new RegExp(either(/\[(?:[^\\\]]|\\.)*\]/, /\(\?<(?![=!])[^>]+>/, /\(\?'[^']+'/, /\(\??/, /\\([1-9][0-9]*)/, /\\./));
		/**
		* @param {(string | RegExp)[]} regexps
		* @param {{joinWith: string}} opts
		* @returns {string}
		*/
		function _rewriteBackreferences(regexps, { joinWith }) {
			let numCaptures = 0;
			return regexps.map((regex) => {
				numCaptures += 1;
				const offset = numCaptures;
				let re = source(regex);
				let out = "";
				while (re.length > 0) {
					const match = BACKREF_RE.exec(re);
					if (!match) {
						out += re;
						break;
					}
					out += re.substring(0, match.index);
					re = re.substring(match.index + match[0].length);
					if (match[0][0] === "\\" && match[1]) out += "\\" + String(Number(match[1]) + offset);
					else {
						out += match[0];
						if (match[0] === "(" || /^\(\?[<']/.test(match[0])) numCaptures++;
					}
				}
				return out;
			}).map((re) => `(${re})`).join(joinWith);
		}
		/** @typedef {import('highlight.js').Mode} Mode */
		/** @typedef {import('highlight.js').ModeCallback} ModeCallback */
		var MATCH_NOTHING_RE = /\b\B/;
		var IDENT_RE = "[a-zA-Z]\\w*";
		var UNDERSCORE_IDENT_RE = "[a-zA-Z_]\\w*";
		var NUMBER_RE = "\\b\\d+(\\.\\d+)?";
		var C_NUMBER_RE = "(-?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)";
		var BINARY_NUMBER_RE = "\\b(0b[01]+)";
		var RE_STARTERS_RE = "!|!=|!==|%|%=|&|&&|&=|\\*|\\*=|\\+|\\+=|,|-|-=|/=|/|:|;|<<|<<=|<=|<|===|==|=|>>>=|>>=|>=|>>>|>>|>|\\?|\\[|\\{|\\(|\\^|\\^=|\\||\\|=|\\|\\||~";
		/**
		* @param { Partial<Mode> & {binary?: string | RegExp} } opts
		*/
		var SHEBANG = (opts = {}) => {
			const beginShebang = /^#![ ]*\//;
			if (opts.binary) opts.begin = concat(beginShebang, /.*\b/, opts.binary, /\b.*/);
			return inherit$1({
				scope: "meta",
				begin: beginShebang,
				end: /$/,
				relevance: 0,
				/** @type {ModeCallback} */
				"on:begin": (m, resp) => {
					if (m.index !== 0) resp.ignoreMatch();
				}
			}, opts);
		};
		var BACKSLASH_ESCAPE = {
			begin: "\\\\[\\s\\S]",
			relevance: 0
		};
		var APOS_STRING_MODE = {
			scope: "string",
			begin: "'",
			end: "'",
			illegal: "\\n",
			contains: [BACKSLASH_ESCAPE]
		};
		var QUOTE_STRING_MODE = {
			scope: "string",
			begin: "\"",
			end: "\"",
			illegal: "\\n",
			contains: [BACKSLASH_ESCAPE]
		};
		var PHRASAL_WORDS_MODE = { begin: /\b(a|an|the|are|I'm|isn't|don't|doesn't|won't|but|just|should|pretty|simply|enough|gonna|going|wtf|so|such|will|you|your|they|like|more)\b/ };
		/**
		* Creates a comment mode
		*
		* @param {string | RegExp} begin
		* @param {string | RegExp} end
		* @param {Mode | {}} [modeOptions]
		* @returns {Partial<Mode>}
		*/
		var COMMENT = function(begin, end, modeOptions = {}) {
			const mode = inherit$1({
				scope: "comment",
				begin,
				end,
				contains: []
			}, modeOptions);
			mode.contains.push({
				scope: "doctag",
				begin: "[ ]*(?=(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):)",
				end: /(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):/,
				excludeBegin: true,
				relevance: 0
			});
			const ENGLISH_WORD = either("I", "a", "is", "so", "us", "to", "at", "if", "in", "it", "on", /[A-Za-z]+['](d|ve|re|ll|t|s|n)/, /[A-Za-z]+[-][a-z]+/, /[A-Za-z][a-z]{2,}/);
			mode.contains.push({ begin: concat(/[ ]+/, "(", ENGLISH_WORD, /[.]?[:]?([.][ ]|[ ])/, "){3}") });
			return mode;
		};
		var C_LINE_COMMENT_MODE = COMMENT("//", "$");
		var C_BLOCK_COMMENT_MODE = COMMENT("/\\*", "\\*/");
		var HASH_COMMENT_MODE = COMMENT("#", "$");
		var NUMBER_MODE = {
			scope: "number",
			begin: NUMBER_RE,
			relevance: 0
		};
		var C_NUMBER_MODE = {
			scope: "number",
			begin: C_NUMBER_RE,
			relevance: 0
		};
		var BINARY_NUMBER_MODE = {
			scope: "number",
			begin: BINARY_NUMBER_RE,
			relevance: 0
		};
		var REGEXP_MODE = {
			scope: "regexp",
			begin: /\/(?=[^/\n]*\/)/,
			end: /\/[gimuy]*/,
			contains: [BACKSLASH_ESCAPE, {
				begin: /\[/,
				end: /\]/,
				relevance: 0,
				contains: [BACKSLASH_ESCAPE]
			}]
		};
		var TITLE_MODE = {
			scope: "title",
			begin: IDENT_RE,
			relevance: 0
		};
		var UNDERSCORE_TITLE_MODE = {
			scope: "title",
			begin: UNDERSCORE_IDENT_RE,
			relevance: 0
		};
		var METHOD_GUARD = {
			begin: "\\.\\s*[a-zA-Z_]\\w*",
			relevance: 0
		};
		/**
		* Adds end same as begin mechanics to a mode
		*
		* Your mode must include at least a single () match group as that first match
		* group is what is used for comparison
		* @param {Partial<Mode>} mode
		*/
		var END_SAME_AS_BEGIN = function(mode) {
			return Object.assign(mode, {
				/** @type {ModeCallback} */
				"on:begin": (m, resp) => {
					resp.data._beginMatch = m[1];
				},
				/** @type {ModeCallback} */
				"on:end": (m, resp) => {
					if (resp.data._beginMatch !== m[1]) resp.ignoreMatch();
				}
			});
		};
		var MODES = /*#__PURE__*/ Object.freeze({
			__proto__: null,
			APOS_STRING_MODE,
			BACKSLASH_ESCAPE,
			BINARY_NUMBER_MODE,
			BINARY_NUMBER_RE,
			COMMENT,
			C_BLOCK_COMMENT_MODE,
			C_LINE_COMMENT_MODE,
			C_NUMBER_MODE,
			C_NUMBER_RE,
			END_SAME_AS_BEGIN,
			HASH_COMMENT_MODE,
			IDENT_RE,
			MATCH_NOTHING_RE,
			METHOD_GUARD,
			NUMBER_MODE,
			NUMBER_RE,
			PHRASAL_WORDS_MODE,
			QUOTE_STRING_MODE,
			REGEXP_MODE,
			RE_STARTERS_RE,
			SHEBANG,
			TITLE_MODE,
			UNDERSCORE_IDENT_RE,
			UNDERSCORE_TITLE_MODE
		});
		/**
		@typedef {import('highlight.js').CallbackResponse} CallbackResponse
		@typedef {import('highlight.js').CompilerExt} CompilerExt
		*/
		/**
		* Skip a match if it has a preceding dot
		*
		* This is used for `beginKeywords` to prevent matching expressions such as
		* `bob.keyword.do()`. The mode compiler automatically wires this up as a
		* special _internal_ 'on:begin' callback for modes with `beginKeywords`
		* @param {RegExpMatchArray} match
		* @param {CallbackResponse} response
		*/
		function skipIfHasPrecedingDot(match, response) {
			if (match.input[match.index - 1] === ".") response.ignoreMatch();
		}
		/**
		*
		* @type {CompilerExt}
		*/
		function scopeClassName(mode, _parent) {
			if (mode.className !== void 0) {
				mode.scope = mode.className;
				delete mode.className;
			}
		}
		/**
		* `beginKeywords` syntactic sugar
		* @type {CompilerExt}
		*/
		function beginKeywords(mode, parent) {
			if (!parent) return;
			if (!mode.beginKeywords) return;
			mode.begin = "\\b(" + mode.beginKeywords.split(" ").join("|") + ")(?!\\.)(?=\\b|\\s)";
			mode.__beforeBegin = skipIfHasPrecedingDot;
			mode.keywords = mode.keywords || mode.beginKeywords;
			delete mode.beginKeywords;
			if (mode.relevance === void 0) mode.relevance = 0;
		}
		/**
		* Allow `illegal` to contain an array of illegal values
		* @type {CompilerExt}
		*/
		function compileIllegal(mode, _parent) {
			if (!Array.isArray(mode.illegal)) return;
			mode.illegal = either(...mode.illegal);
		}
		/**
		* `match` to match a single expression for readability
		* @type {CompilerExt}
		*/
		function compileMatch(mode, _parent) {
			if (!mode.match) return;
			if (mode.begin || mode.end) throw new Error("begin & end are not supported with match");
			mode.begin = mode.match;
			delete mode.match;
		}
		/**
		* provides the default 1 relevance to all modes
		* @type {CompilerExt}
		*/
		function compileRelevance(mode, _parent) {
			if (mode.relevance === void 0) mode.relevance = 1;
		}
		var beforeMatchExt = (mode, parent) => {
			if (!mode.beforeMatch) return;
			if (mode.starts) throw new Error("beforeMatch cannot be used with starts");
			const originalMode = Object.assign({}, mode);
			Object.keys(mode).forEach((key) => {
				delete mode[key];
			});
			mode.keywords = originalMode.keywords;
			mode.begin = concat(originalMode.beforeMatch, lookahead(originalMode.begin));
			mode.starts = {
				relevance: 0,
				contains: [Object.assign(originalMode, { endsParent: true })]
			};
			mode.relevance = 0;
			delete originalMode.beforeMatch;
		};
		var COMMON_KEYWORDS = [
			"of",
			"and",
			"for",
			"in",
			"not",
			"or",
			"if",
			"then",
			"parent",
			"list",
			"value"
		];
		var DEFAULT_KEYWORD_SCOPE = "keyword";
		/**
		* Given raw keywords from a language definition, compile them.
		*
		* @param {string | Record<string,string|string[]> | Array<string>} rawKeywords
		* @param {boolean} caseInsensitive
		*/
		function compileKeywords(rawKeywords, caseInsensitive, scopeName = DEFAULT_KEYWORD_SCOPE) {
			/** @type {import("highlight.js/private").KeywordDict} */
			const compiledKeywords = Object.create(null);
			if (typeof rawKeywords === "string") compileList(scopeName, rawKeywords.split(" "));
			else if (Array.isArray(rawKeywords)) compileList(scopeName, rawKeywords);
			else Object.keys(rawKeywords).forEach(function(scopeName) {
				Object.assign(compiledKeywords, compileKeywords(rawKeywords[scopeName], caseInsensitive, scopeName));
			});
			return compiledKeywords;
			/**
			* Compiles an individual list of keywords
			*
			* Ex: "for if when while|5"
			*
			* @param {string} scopeName
			* @param {Array<string>} keywordList
			*/
			function compileList(scopeName, keywordList) {
				if (caseInsensitive) keywordList = keywordList.map((x) => x.toLowerCase());
				keywordList.forEach(function(keyword) {
					const pair = keyword.split("|");
					compiledKeywords[pair[0]] = [scopeName, scoreForKeyword(pair[0], pair[1])];
				});
			}
		}
		/**
		* Returns the proper score for a given keyword
		*
		* Also takes into account comment keywords, which will be scored 0 UNLESS
		* another score has been manually assigned.
		* @param {string} keyword
		* @param {string} [providedScore]
		*/
		function scoreForKeyword(keyword, providedScore) {
			if (providedScore) return Number(providedScore);
			return commonKeyword(keyword) ? 0 : 1;
		}
		/**
		* Determines if a given keyword is common or not
		*
		* @param {string} keyword */
		function commonKeyword(keyword) {
			return COMMON_KEYWORDS.includes(keyword.toLowerCase());
		}
		/**
		* @type {Record<string, boolean>}
		*/
		var seenDeprecations = {};
		/**
		* @param {string} message
		*/
		var error = (message) => {
			console.error(message);
		};
		/**
		* @param {string} message
		* @param {any} args
		*/
		var warn = (message, ...args) => {
			console.log(`WARN: ${message}`, ...args);
		};
		/**
		* @param {string} version
		* @param {string} message
		*/
		var deprecated = (version, message) => {
			if (seenDeprecations[`${version}/${message}`]) return;
			console.log(`Deprecated as of ${version}. ${message}`);
			seenDeprecations[`${version}/${message}`] = true;
		};
		/**
		@typedef {import('highlight.js').CompiledMode} CompiledMode
		*/
		var MultiClassError = /* @__PURE__ */ new Error();
		/**
		* Renumbers labeled scope names to account for additional inner match
		* groups that otherwise would break everything.
		*
		* Lets say we 3 match scopes:
		*
		*   { 1 => ..., 2 => ..., 3 => ... }
		*
		* So what we need is a clean match like this:
		*
		*   (a)(b)(c) => [ "a", "b", "c" ]
		*
		* But this falls apart with inner match groups:
		*
		* (a)(((b)))(c) => ["a", "b", "b", "b", "c" ]
		*
		* Our scopes are now "out of alignment" and we're repeating `b` 3 times.
		* What needs to happen is the numbers are remapped:
		*
		*   { 1 => ..., 2 => ..., 5 => ... }
		*
		* We also need to know that the ONLY groups that should be output
		* are 1, 2, and 5.  This function handles this behavior.
		*
		* @param {CompiledMode} mode
		* @param {Array<RegExp | string>} regexes
		* @param {{key: "beginScope"|"endScope"}} opts
		*/
		function remapScopeNames(mode, regexes, { key }) {
			let offset = 0;
			const scopeNames = mode[key];
			/** @type Record<number,boolean> */
			const emit = {};
			/** @type Record<number,string> */
			const positions = {};
			for (let i = 1; i <= regexes.length; i++) {
				positions[i + offset] = scopeNames[i];
				emit[i + offset] = true;
				offset += countMatchGroups(regexes[i - 1]);
			}
			mode[key] = positions;
			mode[key]._emit = emit;
			mode[key]._multi = true;
		}
		/**
		* @param {CompiledMode} mode
		*/
		function beginMultiClass(mode) {
			if (!Array.isArray(mode.begin)) return;
			if (mode.skip || mode.excludeBegin || mode.returnBegin) {
				error("skip, excludeBegin, returnBegin not compatible with beginScope: {}");
				throw MultiClassError;
			}
			if (typeof mode.beginScope !== "object" || mode.beginScope === null) {
				error("beginScope must be object");
				throw MultiClassError;
			}
			remapScopeNames(mode, mode.begin, { key: "beginScope" });
			mode.begin = _rewriteBackreferences(mode.begin, { joinWith: "" });
		}
		/**
		* @param {CompiledMode} mode
		*/
		function endMultiClass(mode) {
			if (!Array.isArray(mode.end)) return;
			if (mode.skip || mode.excludeEnd || mode.returnEnd) {
				error("skip, excludeEnd, returnEnd not compatible with endScope: {}");
				throw MultiClassError;
			}
			if (typeof mode.endScope !== "object" || mode.endScope === null) {
				error("endScope must be object");
				throw MultiClassError;
			}
			remapScopeNames(mode, mode.end, { key: "endScope" });
			mode.end = _rewriteBackreferences(mode.end, { joinWith: "" });
		}
		/**
		* this exists only to allow `scope: {}` to be used beside `match:`
		* Otherwise `beginScope` would necessary and that would look weird
		
		{
		match: [ /def/, /\w+/ ]
		scope: { 1: "keyword" , 2: "title" }
		}
		
		* @param {CompiledMode} mode
		*/
		function scopeSugar(mode) {
			if (mode.scope && typeof mode.scope === "object" && mode.scope !== null) {
				mode.beginScope = mode.scope;
				delete mode.scope;
			}
		}
		/**
		* @param {CompiledMode} mode
		*/
		function MultiClass(mode) {
			scopeSugar(mode);
			if (typeof mode.beginScope === "string") mode.beginScope = { _wrap: mode.beginScope };
			if (typeof mode.endScope === "string") mode.endScope = { _wrap: mode.endScope };
			beginMultiClass(mode);
			endMultiClass(mode);
		}
		/**
		@typedef {import('highlight.js').Mode} Mode
		@typedef {import('highlight.js').CompiledMode} CompiledMode
		@typedef {import('highlight.js').Language} Language
		@typedef {import('highlight.js').HLJSPlugin} HLJSPlugin
		@typedef {import('highlight.js').CompiledLanguage} CompiledLanguage
		*/
		/**
		* Compiles a language definition result
		*
		* Given the raw result of a language definition (Language), compiles this so
		* that it is ready for highlighting code.
		* @param {Language} language
		* @returns {CompiledLanguage}
		*/
		function compileLanguage(language) {
			/**
			* Builds a regex with the case sensitivity of the current language
			*
			* @param {RegExp | string} value
			* @param {boolean} [global]
			*/
			function langRe(value, global) {
				return new RegExp(source(value), "m" + (language.case_insensitive ? "i" : "") + (language.unicodeRegex ? "u" : "") + (global ? "g" : ""));
			}
			/**
			Stores multiple regular expressions and allows you to quickly search for
			them all in a string simultaneously - returning the first match.  It does
			this by creating a huge (a|b|c) regex - each individual item wrapped with ()
			and joined by `|` - using match groups to track position.  When a match is
			found checking which position in the array has content allows us to figure
			out which of the original regexes / match groups triggered the match.
			
			The match object itself (the result of `Regex.exec`) is returned but also
			enhanced by merging in any meta-data that was registered with the regex.
			This is how we keep track of which mode matched, and what type of rule
			(`illegal`, `begin`, end, etc).
			*/
			class MultiRegex {
				constructor() {
					this.matchIndexes = {};
					this.regexes = [];
					this.matchAt = 1;
					this.position = 0;
				}
				addRule(re, opts) {
					opts.position = this.position++;
					this.matchIndexes[this.matchAt] = opts;
					this.regexes.push([opts, re]);
					this.matchAt += countMatchGroups(re) + 1;
				}
				compile() {
					if (this.regexes.length === 0) this.exec = () => null;
					const terminators = this.regexes.map((el) => el[1]);
					this.matcherRe = langRe(_rewriteBackreferences(terminators, { joinWith: "|" }), true);
					this.lastIndex = 0;
				}
				/** @param {string} s */
				exec(s) {
					this.matcherRe.lastIndex = this.lastIndex;
					const match = this.matcherRe.exec(s);
					if (!match) return null;
					const i = match.findIndex((el, i) => i > 0 && el !== void 0);
					const matchData = this.matchIndexes[i];
					match.splice(0, i);
					return Object.assign(match, matchData);
				}
			}
			class ResumableMultiRegex {
				constructor() {
					this.rules = [];
					this.multiRegexes = [];
					this.count = 0;
					this.lastIndex = 0;
					this.regexIndex = 0;
				}
				getMatcher(index) {
					if (this.multiRegexes[index]) return this.multiRegexes[index];
					const matcher = new MultiRegex();
					this.rules.slice(index).forEach(([re, opts]) => matcher.addRule(re, opts));
					matcher.compile();
					this.multiRegexes[index] = matcher;
					return matcher;
				}
				resumingScanAtSamePosition() {
					return this.regexIndex !== 0;
				}
				considerAll() {
					this.regexIndex = 0;
				}
				addRule(re, opts) {
					this.rules.push([re, opts]);
					if (opts.type === "begin") this.count++;
				}
				/** @param {string} s */
				exec(s) {
					const m = this.getMatcher(this.regexIndex);
					m.lastIndex = this.lastIndex;
					let result = m.exec(s);
					if (this.resumingScanAtSamePosition()) {
						if (result && result.index === this.lastIndex);
						else {
							const m2 = this.getMatcher(0);
							m2.lastIndex = this.lastIndex + 1;
							result = m2.exec(s);
						}
					}
					if (result) {
						this.regexIndex += result.position + 1;
						if (this.regexIndex === this.count) this.considerAll();
					}
					return result;
				}
			}
			/**
			* Given a mode, builds a huge ResumableMultiRegex that can be used to walk
			* the content and find matches.
			*
			* @param {CompiledMode} mode
			* @returns {ResumableMultiRegex}
			*/
			function buildModeRegex(mode) {
				const mm = new ResumableMultiRegex();
				mode.contains.forEach((term) => mm.addRule(term.begin, {
					rule: term,
					type: "begin"
				}));
				if (mode.terminatorEnd) mm.addRule(mode.terminatorEnd, { type: "end" });
				if (mode.illegal) mm.addRule(mode.illegal, { type: "illegal" });
				return mm;
			}
			/** skip vs abort vs ignore
			*
			* @skip   - The mode is still entered and exited normally (and contains rules apply),
			*           but all content is held and added to the parent buffer rather than being
			*           output when the mode ends.  Mostly used with `sublanguage` to build up
			*           a single large buffer than can be parsed by sublanguage.
			*
			*             - The mode begin ands ends normally.
			*             - Content matched is added to the parent mode buffer.
			*             - The parser cursor is moved forward normally.
			*
			* @abort  - A hack placeholder until we have ignore.  Aborts the mode (as if it
			*           never matched) but DOES NOT continue to match subsequent `contains`
			*           modes.  Abort is bad/suboptimal because it can result in modes
			*           farther down not getting applied because an earlier rule eats the
			*           content but then aborts.
			*
			*             - The mode does not begin.
			*             - Content matched by `begin` is added to the mode buffer.
			*             - The parser cursor is moved forward accordingly.
			*
			* @ignore - Ignores the mode (as if it never matched) and continues to match any
			*           subsequent `contains` modes.  Ignore isn't technically possible with
			*           the current parser implementation.
			*
			*             - The mode does not begin.
			*             - Content matched by `begin` is ignored.
			*             - The parser cursor is not moved forward.
			*/
			/**
			* Compiles an individual mode
			*
			* This can raise an error if the mode contains certain detectable known logic
			* issues.
			* @param {Mode} mode
			* @param {CompiledMode | null} [parent]
			* @returns {CompiledMode | never}
			*/
			function compileMode(mode, parent) {
				const cmode = mode;
				if (mode.isCompiled) return cmode;
				[
					scopeClassName,
					compileMatch,
					MultiClass,
					beforeMatchExt
				].forEach((ext) => ext(mode, parent));
				language.compilerExtensions.forEach((ext) => ext(mode, parent));
				mode.__beforeBegin = null;
				[
					beginKeywords,
					compileIllegal,
					compileRelevance
				].forEach((ext) => ext(mode, parent));
				mode.isCompiled = true;
				let keywordPattern = null;
				if (typeof mode.keywords === "object" && mode.keywords.$pattern) {
					mode.keywords = Object.assign({}, mode.keywords);
					keywordPattern = mode.keywords.$pattern;
					delete mode.keywords.$pattern;
				}
				keywordPattern = keywordPattern || /\w+/;
				if (mode.keywords) mode.keywords = compileKeywords(mode.keywords, language.case_insensitive);
				cmode.keywordPatternRe = langRe(keywordPattern, true);
				if (parent) {
					if (!mode.begin) mode.begin = /\B|\b/;
					cmode.beginRe = langRe(cmode.begin);
					if (!mode.end && !mode.endsWithParent) mode.end = /\B|\b/;
					if (mode.end) cmode.endRe = langRe(cmode.end);
					cmode.terminatorEnd = source(cmode.end) || "";
					if (mode.endsWithParent && parent.terminatorEnd) cmode.terminatorEnd += (mode.end ? "|" : "") + parent.terminatorEnd;
				}
				if (mode.illegal) cmode.illegalRe = langRe(mode.illegal);
				if (!mode.contains) mode.contains = [];
				mode.contains = [].concat(...mode.contains.map(function(c) {
					return expandOrCloneMode(c === "self" ? mode : c);
				}));
				mode.contains.forEach(function(c) {
					compileMode(c, cmode);
				});
				if (mode.starts) compileMode(mode.starts, parent);
				cmode.matcher = buildModeRegex(cmode);
				return cmode;
			}
			if (!language.compilerExtensions) language.compilerExtensions = [];
			if (language.contains && language.contains.includes("self")) throw new Error("ERR: contains `self` is not supported at the top-level of a language.  See documentation.");
			language.classNameAliases = inherit$1(language.classNameAliases || {});
			return compileMode(language);
		}
		/**
		* Determines if a mode has a dependency on it's parent or not
		*
		* If a mode does have a parent dependency then often we need to clone it if
		* it's used in multiple places so that each copy points to the correct parent,
		* where-as modes without a parent can often safely be re-used at the bottom of
		* a mode chain.
		*
		* @param {Mode | null} mode
		* @returns {boolean} - is there a dependency on the parent?
		* */
		function dependencyOnParent(mode) {
			if (!mode) return false;
			return mode.endsWithParent || dependencyOnParent(mode.starts);
		}
		/**
		* Expands a mode or clones it if necessary
		*
		* This is necessary for modes with parental dependenceis (see notes on
		* `dependencyOnParent`) and for nodes that have `variants` - which must then be
		* exploded into their own individual modes at compile time.
		*
		* @param {Mode} mode
		* @returns {Mode | Mode[]}
		* */
		function expandOrCloneMode(mode) {
			if (mode.variants && !mode.cachedVariants) mode.cachedVariants = mode.variants.map(function(variant) {
				return inherit$1(mode, { variants: null }, variant);
			});
			if (mode.cachedVariants) return mode.cachedVariants;
			if (dependencyOnParent(mode)) return inherit$1(mode, { starts: mode.starts ? inherit$1(mode.starts) : null });
			if (Object.isFrozen(mode)) return inherit$1(mode);
			return mode;
		}
		var version = "11.12.0";
		var HTMLInjectionError = class extends Error {
			constructor(reason, html) {
				super(reason);
				this.name = "HTMLInjectionError";
				this.html = html;
			}
		};
		/**
		@typedef {import('highlight.js').Mode} Mode
		@typedef {import('highlight.js').CompiledMode} CompiledMode
		@typedef {import('highlight.js').CompiledScope} CompiledScope
		@typedef {import('highlight.js').Language} Language
		@typedef {import('highlight.js').HLJSApi} HLJSApi
		@typedef {import('highlight.js').HLJSPlugin} HLJSPlugin
		@typedef {import('highlight.js').PluginEvent} PluginEvent
		@typedef {import('highlight.js').HLJSOptions} HLJSOptions
		@typedef {import('highlight.js').LanguageFn} LanguageFn
		@typedef {import('highlight.js').HighlightedHTMLElement} HighlightedHTMLElement
		@typedef {import('highlight.js').BeforeHighlightContext} BeforeHighlightContext
		@typedef {import('highlight.js/private').MatchType} MatchType
		@typedef {import('highlight.js/private').KeywordData} KeywordData
		@typedef {import('highlight.js/private').EnhancedMatch} EnhancedMatch
		@typedef {import('highlight.js/private').AnnotatedError} AnnotatedError
		@typedef {import('highlight.js').AutoHighlightResult} AutoHighlightResult
		@typedef {import('highlight.js').HighlightOptions} HighlightOptions
		@typedef {import('highlight.js').HighlightResult} HighlightResult
		*/
		var escape = escapeHTML;
		var inherit = inherit$1;
		var NO_MATCH = Symbol("nomatch");
		var MAX_KEYWORD_HITS = 7;
		/**
		* @param {any} hljs - object that is extended (legacy)
		* @returns {HLJSApi}
		*/
		var HLJS = function(hljs) {
			/** @type {Record<string, Language>} */
			const languages = Object.create(null);
			/** @type {Record<string, string>} */
			const aliases = Object.create(null);
			/** @type {HLJSPlugin[]} */
			const plugins = [];
			let SAFE_MODE = true;
			const LANGUAGE_NOT_FOUND = "Could not find the language '{}', did you forget to load/include a language module?";
			/** @type {Language} */
			const PLAINTEXT_LANGUAGE = {
				disableAutodetect: true,
				name: "Plain text",
				contains: []
			};
			/** @type HLJSOptions */
			let options = {
				ignoreUnescapedHTML: false,
				throwUnescapedHTML: false,
				noHighlightRe: /^(no-?highlight)$/i,
				languageDetectRe: /\blang(?:uage)?-([\w-]+)\b/i,
				classPrefix: "hljs-",
				cssSelector: "pre code",
				languages: null,
				__emitter: TokenTreeEmitter
			};
			/**
			* Tests a language name to see if highlighting should be skipped
			* @param {string} languageName
			*/
			function shouldNotHighlight(languageName) {
				return options.noHighlightRe.test(languageName);
			}
			/**
			* @param {HighlightedHTMLElement} block - the HTML element to determine language for
			*/
			function blockLanguage(block) {
				let classes = block.className + " ";
				classes += block.parentNode ? block.parentNode.className : "";
				const match = options.languageDetectRe.exec(classes);
				if (match) {
					const language = getLanguage(match[1]);
					if (!language) {
						warn(LANGUAGE_NOT_FOUND.replace("{}", match[1]));
						warn("Falling back to no-highlight mode for this block.", block);
					}
					return language ? match[1] : "no-highlight";
				}
				return classes.split(/\s+/).find((_class) => shouldNotHighlight(_class) || getLanguage(_class));
			}
			/**
			* Core highlighting function.
			*
			* OLD API
			* highlight(lang, code, ignoreIllegals, continuation)
			*
			* NEW API
			* highlight(code, {lang, ignoreIllegals})
			*
			* @param {string} codeOrLanguageName - the language to use for highlighting
			* @param {string | HighlightOptions} optionsOrCode - the code to highlight
			* @param {boolean} [ignoreIllegals] - whether to ignore illegal matches, default is to bail
			*
			* @returns {HighlightResult} Result - an object that represents the result
			* @property {string} language - the language name
			* @property {number} relevance - the relevance score
			* @property {string} value - the highlighted HTML code
			* @property {string} code - the original raw code
			* @property {CompiledMode} top - top of the current mode stack
			* @property {boolean} illegal - indicates whether any illegal matches were found
			*/
			function highlight(codeOrLanguageName, optionsOrCode, ignoreIllegals) {
				let code = "";
				let languageName = "";
				if (typeof optionsOrCode === "object") {
					code = codeOrLanguageName;
					ignoreIllegals = optionsOrCode.ignoreIllegals;
					languageName = optionsOrCode.language;
				} else {
					deprecated("10.7.0", "highlight(lang, code, ...args) has been deprecated.");
					deprecated("10.7.0", "Please use highlight(code, options) instead.\nhttps://github.com/highlightjs/highlight.js/issues/2277");
					languageName = codeOrLanguageName;
					code = optionsOrCode;
				}
				if (ignoreIllegals === void 0) ignoreIllegals = true;
				/** @type {BeforeHighlightContext} */
				const context = {
					code,
					language: languageName
				};
				fire("before:highlight", context);
				const result = context.result ? context.result : _highlight(context.language, context.code, ignoreIllegals);
				result.code = context.code;
				fire("after:highlight", result);
				return result;
			}
			/**
			* private highlight that's used internally and does not fire callbacks
			*
			* @param {string} languageName - the language to use for highlighting
			* @param {string} codeToHighlight - the code to highlight
			* @param {boolean?} [ignoreIllegals] - whether to ignore illegal matches, default is to bail
			* @param {CompiledMode?} [continuation] - current continuation mode, if any
			* @returns {HighlightResult} - result of the highlight operation
			*/
			function _highlight(languageName, codeToHighlight, ignoreIllegals, continuation) {
				const keywordHits = Object.create(null);
				/**
				* Return keyword data if a match is a keyword
				* @param {CompiledMode} mode - current mode
				* @param {string} matchText - the textual match
				* @returns {KeywordData | false}
				*/
				function keywordData(mode, matchText) {
					return mode.keywords[matchText];
				}
				function processKeywords() {
					if (!top.keywords) {
						emitter.addText(modeBuffer);
						return;
					}
					let lastIndex = 0;
					top.keywordPatternRe.lastIndex = 0;
					let match = top.keywordPatternRe.exec(modeBuffer);
					let buf = "";
					while (match) {
						buf += modeBuffer.substring(lastIndex, match.index);
						const word = language.case_insensitive ? match[0].toLowerCase() : match[0];
						const data = keywordData(top, word);
						if (data) {
							const [kind, keywordRelevance] = data;
							emitter.addText(buf);
							buf = "";
							keywordHits[word] = (keywordHits[word] || 0) + 1;
							if (keywordHits[word] <= MAX_KEYWORD_HITS) relevance += keywordRelevance;
							if (kind.startsWith("_")) buf += match[0];
							else {
								const cssClass = language.classNameAliases[kind] || kind;
								emitKeyword(match[0], cssClass);
							}
						} else buf += match[0];
						lastIndex = top.keywordPatternRe.lastIndex;
						match = top.keywordPatternRe.exec(modeBuffer);
					}
					buf += modeBuffer.substring(lastIndex);
					emitter.addText(buf);
				}
				function processSubLanguage() {
					if (modeBuffer === "") return;
					/** @type HighlightResult */
					let result = null;
					if (typeof top.subLanguage === "string") {
						if (!languages[top.subLanguage]) {
							emitter.addText(modeBuffer);
							return;
						}
						result = _highlight(top.subLanguage, modeBuffer, true, continuations[top.subLanguage]);
						continuations[top.subLanguage] = result._top;
					} else result = highlightAuto(modeBuffer, top.subLanguage.length ? top.subLanguage : null);
					if (top.relevance > 0) relevance += result.relevance;
					emitter.__addSublanguage(result._emitter, result.language);
				}
				function processBuffer() {
					if (top.subLanguage != null) processSubLanguage();
					else processKeywords();
					modeBuffer = "";
				}
				/**
				* @param {string} text
				* @param {string} scope
				*/
				function emitKeyword(keyword, scope) {
					if (keyword === "") return;
					emitter.startScope(scope);
					emitter.addText(keyword);
					emitter.endScope();
				}
				/**
				* @param {CompiledScope} scope
				* @param {RegExpMatchArray} match
				*/
				function emitMultiClass(scope, match) {
					let i = 1;
					const max = match.length - 1;
					while (i <= max) {
						if (!scope._emit[i]) {
							i++;
							continue;
						}
						const klass = language.classNameAliases[scope[i]] || scope[i];
						const text = match[i];
						if (klass) emitKeyword(text, klass);
						else {
							modeBuffer = text;
							processKeywords();
							modeBuffer = "";
						}
						i++;
					}
				}
				/**
				* @param {CompiledMode} mode - new mode to start
				* @param {RegExpMatchArray} match
				*/
				function startNewMode(mode, match) {
					if (mode.scope && typeof mode.scope === "string") emitter.openNode(language.classNameAliases[mode.scope] || mode.scope);
					if (mode.beginScope) {
						if (mode.beginScope._wrap) {
							emitKeyword(modeBuffer, language.classNameAliases[mode.beginScope._wrap] || mode.beginScope._wrap);
							modeBuffer = "";
						} else if (mode.beginScope._multi) {
							emitMultiClass(mode.beginScope, match);
							modeBuffer = "";
						}
					}
					top = Object.create(mode, { parent: { value: top } });
					return top;
				}
				/**
				* @param {CompiledMode } mode - the mode to potentially end
				* @param {RegExpMatchArray} match - the latest match
				* @param {string} matchPlusRemainder - match plus remainder of content
				* @returns {CompiledMode | void} - the next mode, or if void continue on in current mode
				*/
				function endOfMode(mode, match, matchPlusRemainder) {
					let matched = startsWith(mode.endRe, matchPlusRemainder);
					if (matched) {
						if (mode["on:end"]) {
							const resp = new Response(mode);
							mode["on:end"](match, resp);
							if (resp.isMatchIgnored) matched = false;
						}
						if (matched) {
							while (mode.endsParent && mode.parent) mode = mode.parent;
							return mode;
						}
					}
					if (mode.endsWithParent) return endOfMode(mode.parent, match, matchPlusRemainder);
				}
				/**
				* Handle matching but then ignoring a sequence of text
				*
				* @param {string} lexeme - string containing full match text
				*/
				function doIgnore(lexeme) {
					if (top.matcher.regexIndex === 0) {
						modeBuffer += lexeme[0];
						return 1;
					} else {
						resumeScanAtSamePosition = true;
						return 0;
					}
				}
				/**
				* Handle the start of a new potential mode match
				*
				* @param {EnhancedMatch} match - the current match
				* @returns {number} how far to advance the parse cursor
				*/
				function doBeginMatch(match) {
					const lexeme = match[0];
					const newMode = match.rule;
					const resp = new Response(newMode);
					const beforeCallbacks = [newMode.__beforeBegin, newMode["on:begin"]];
					for (const cb of beforeCallbacks) {
						if (!cb) continue;
						cb(match, resp);
						if (resp.isMatchIgnored) return doIgnore(lexeme);
					}
					if (newMode.skip) modeBuffer += lexeme;
					else {
						if (newMode.excludeBegin) modeBuffer += lexeme;
						processBuffer();
						if (!newMode.returnBegin && !newMode.excludeBegin) modeBuffer = lexeme;
					}
					startNewMode(newMode, match);
					return newMode.returnBegin ? 0 : lexeme.length;
				}
				/**
				* Handle the potential end of mode
				*
				* @param {RegExpMatchArray} match - the current match
				*/
				function doEndMatch(match) {
					const lexeme = match[0];
					const matchPlusRemainder = codeToHighlight.substring(match.index);
					const endMode = endOfMode(top, match, matchPlusRemainder);
					if (!endMode) return NO_MATCH;
					const origin = top;
					if (top.endScope && top.endScope._wrap) {
						processBuffer();
						emitKeyword(lexeme, top.endScope._wrap);
					} else if (top.endScope && top.endScope._multi) {
						processBuffer();
						emitMultiClass(top.endScope, match);
					} else if (origin.skip) modeBuffer += lexeme;
					else {
						if (!(origin.returnEnd || origin.excludeEnd)) modeBuffer += lexeme;
						processBuffer();
						if (origin.excludeEnd) modeBuffer = lexeme;
					}
					do {
						if (top.scope) emitter.closeNode();
						if (!top.skip && !top.subLanguage) relevance += top.relevance;
						top = top.parent;
					} while (top !== endMode.parent);
					if (endMode.starts) startNewMode(endMode.starts, match);
					return origin.returnEnd ? 0 : lexeme.length;
				}
				function processContinuations() {
					const list = [];
					for (let current = top; current !== language; current = current.parent) if (current.scope) list.unshift(current.scope);
					list.forEach((item) => emitter.openNode(item));
				}
				/** @type {{type?: MatchType, index?: number, rule?: Mode}}} */
				let lastMatch = {};
				/**
				*  Process an individual match
				*
				* @param {string} textBeforeMatch - text preceding the match (since the last match)
				* @param {EnhancedMatch} [match] - the match itself
				*/
				function processLexeme(textBeforeMatch, match) {
					const lexeme = match && match[0];
					modeBuffer += textBeforeMatch;
					if (lexeme == null) {
						processBuffer();
						return 0;
					}
					if (lastMatch.type === "begin" && match.type === "end" && lastMatch.index === match.index && lexeme === "") {
						modeBuffer += codeToHighlight.slice(match.index, match.index + 1);
						if (!SAFE_MODE) {
							/** @type {AnnotatedError} */
							const err = /* @__PURE__ */ new Error(`0 width match regex (${languageName})`);
							err.languageName = languageName;
							err.badRule = lastMatch.rule;
							throw err;
						}
						return 1;
					}
					lastMatch = match;
					if (match.type === "begin") return doBeginMatch(match);
					else if (match.type === "illegal" && !ignoreIllegals) {
						/** @type {AnnotatedError} */
						const err = /* @__PURE__ */ new Error("Illegal lexeme \"" + lexeme + "\" for mode \"" + (top.scope || "<unnamed>") + "\"");
						err.mode = top;
						throw err;
					} else if (match.type === "end") {
						const processed = doEndMatch(match);
						if (processed !== NO_MATCH) return processed;
					}
					if (match.type === "illegal" && lexeme === "") {
						if (match.index === codeToHighlight.length);
						else modeBuffer += "\n";
						return 1;
					}
					if (iterations > 1e5 && iterations > match.index * 3) throw /* @__PURE__ */ new Error("potential infinite loop, way more iterations than matches");
					modeBuffer += lexeme;
					return lexeme.length;
				}
				const language = getLanguage(languageName);
				if (!language) {
					error(LANGUAGE_NOT_FOUND.replace("{}", languageName));
					throw new Error("Unknown language: \"" + languageName + "\"");
				}
				const md = compileLanguage(language);
				let result = "";
				/** @type {CompiledMode} */
				let top = continuation || md;
				/** @type Record<string,CompiledMode> */
				const continuations = {};
				const emitter = new options.__emitter(options);
				processContinuations();
				let modeBuffer = "";
				let relevance = 0;
				let index = 0;
				let iterations = 0;
				let resumeScanAtSamePosition = false;
				try {
					if (!language.__emitTokens) {
						top.matcher.considerAll();
						for (;;) {
							iterations++;
							if (resumeScanAtSamePosition) resumeScanAtSamePosition = false;
							else top.matcher.considerAll();
							top.matcher.lastIndex = index;
							const match = top.matcher.exec(codeToHighlight);
							if (!match) break;
							const processedCount = processLexeme(codeToHighlight.substring(index, match.index), match);
							index = match.index + processedCount;
						}
						processLexeme(codeToHighlight.substring(index));
					} else language.__emitTokens(codeToHighlight, emitter);
					emitter.finalize();
					result = emitter.toHTML();
					return {
						language: languageName,
						value: result,
						relevance,
						illegal: false,
						_emitter: emitter,
						_top: top
					};
				} catch (err) {
					if (err.message && err.message.includes("Illegal")) return {
						language: languageName,
						value: escape(codeToHighlight),
						illegal: true,
						relevance: 0,
						_illegalBy: {
							message: err.message,
							index,
							context: codeToHighlight.slice(index - 100, index + 100),
							mode: err.mode,
							resultSoFar: result
						},
						_emitter: emitter
					};
					else if (SAFE_MODE) return {
						language: languageName,
						value: escape(codeToHighlight),
						illegal: false,
						relevance: 0,
						errorRaised: err,
						_emitter: emitter,
						_top: top
					};
					else throw err;
				}
			}
			/**
			* returns a valid highlight result, without actually doing any actual work,
			* auto highlight starts with this and it's possible for small snippets that
			* auto-detection may not find a better match
			* @param {string} code
			* @returns {HighlightResult}
			*/
			function justTextHighlightResult(code) {
				const result = {
					value: escape(code),
					illegal: false,
					relevance: 0,
					_top: PLAINTEXT_LANGUAGE,
					_emitter: new options.__emitter(options)
				};
				result._emitter.addText(code);
				return result;
			}
			/**
			Highlighting with language detection. Accepts a string with the code to
			highlight. Returns an object with the following properties:
			
			- language (detected language)
			- relevance (int)
			- value (an HTML string with highlighting markup)
			- secondBest (object with the same structure for second-best heuristically
			detected language, may be absent)
			
			@param {string} code
			@param {Array<string>} [languageSubset]
			@returns {AutoHighlightResult}
			*/
			function highlightAuto(code, languageSubset) {
				languageSubset = languageSubset || options.languages || Object.keys(languages);
				const plaintext = justTextHighlightResult(code);
				const results = languageSubset.filter(getLanguage).filter(autoDetection).map((name) => _highlight(name, code, false));
				results.unshift(plaintext);
				const [best, secondBest] = results.sort((a, b) => {
					if (a.relevance !== b.relevance) return b.relevance - a.relevance;
					if (a.language && b.language) {
						if (getLanguage(a.language).supersetOf === b.language) return 1;
						else if (getLanguage(b.language).supersetOf === a.language) return -1;
					}
					return 0;
				});
				/** @type {AutoHighlightResult} */
				const result = best;
				result.secondBest = secondBest;
				return result;
			}
			/**
			* Builds new class name for block given the language name
			*
			* @param {HTMLElement} element
			* @param {string} [currentLang]
			* @param {string} [resultLang]
			*/
			function updateClassName(element, currentLang, resultLang) {
				const language = currentLang && aliases[currentLang] || resultLang;
				element.classList.add("hljs");
				element.classList.add(`language-${language}`);
			}
			/**
			* Applies highlighting to a DOM node containing code.
			*
			* @param {HighlightedHTMLElement} element - the HTML element to highlight
			*/
			function highlightElement(element) {
				/** @type HTMLElement */
				let node = null;
				const language = blockLanguage(element);
				if (shouldNotHighlight(language)) return;
				fire("before:highlightElement", {
					el: element,
					language
				});
				if (element.dataset.highlighted) {
					console.log("Element previously highlighted. To highlight again, first unset `dataset.highlighted`.", element);
					return;
				}
				if (element.children.length > 0) {
					if (!options.ignoreUnescapedHTML) {
						console.warn("One of your code blocks includes unescaped HTML. This is a potentially serious security risk.");
						console.warn("https://github.com/highlightjs/highlight.js/wiki/security");
						console.warn("The element with unescaped HTML:");
						console.warn(element);
					}
					if (options.throwUnescapedHTML) throw new HTMLInjectionError("One of your code blocks includes unescaped HTML.", element.innerHTML);
				}
				node = element;
				const text = node.textContent;
				const result = language ? highlight(text, {
					language,
					ignoreIllegals: true
				}) : highlightAuto(text);
				element.innerHTML = result.value;
				element.dataset.highlighted = "yes";
				updateClassName(element, language, result.language);
				element.result = {
					language: result.language,
					re: result.relevance,
					relevance: result.relevance
				};
				if (result.secondBest) element.secondBest = {
					language: result.secondBest.language,
					relevance: result.secondBest.relevance
				};
				fire("after:highlightElement", {
					el: element,
					result,
					text
				});
			}
			/**
			* Updates highlight.js global options with the passed options
			*
			* @param {Partial<HLJSOptions>} userOptions
			*/
			function configure(userOptions) {
				options = inherit(options, userOptions);
			}
			const initHighlighting = () => {
				highlightAll();
				deprecated("10.6.0", "initHighlighting() deprecated.  Use highlightAll() now.");
			};
			function initHighlightingOnLoad() {
				highlightAll();
				deprecated("10.6.0", "initHighlightingOnLoad() deprecated.  Use highlightAll() now.");
			}
			let wantsHighlight = false;
			/**
			* auto-highlights all pre>code elements on the page
			*/
			function highlightAll() {
				function boot() {
					highlightAll();
				}
				if (document.readyState === "loading") {
					if (!wantsHighlight) window.addEventListener("DOMContentLoaded", boot, false);
					wantsHighlight = true;
					return;
				}
				document.querySelectorAll(options.cssSelector).forEach(highlightElement);
			}
			/**
			* Register a language grammar module
			*
			* @param {string} languageName
			* @param {LanguageFn} languageDefinition
			*/
			function registerLanguage(languageName, languageDefinition) {
				let lang = null;
				try {
					lang = languageDefinition(hljs);
				} catch (error$1) {
					error("Language definition for '{}' could not be registered.".replace("{}", languageName));
					if (!SAFE_MODE) throw error$1;
					else error(error$1);
					lang = PLAINTEXT_LANGUAGE;
				}
				if (!lang.name) lang.name = languageName;
				languages[languageName] = lang;
				lang.rawDefinition = languageDefinition.bind(null, hljs);
				if (lang.aliases) registerAliases(lang.aliases, { languageName });
			}
			/**
			* Remove a language grammar module
			*
			* @param {string} languageName
			*/
			function unregisterLanguage(languageName) {
				delete languages[languageName];
				for (const alias of Object.keys(aliases)) if (aliases[alias] === languageName) delete aliases[alias];
			}
			/**
			* @returns {string[]} List of language internal names
			*/
			function listLanguages() {
				return Object.keys(languages);
			}
			/**
			* @param {string} name - name of the language to retrieve
			* @returns {Language | undefined}
			*/
			function getLanguage(name) {
				name = (name || "").toLowerCase();
				return languages[name] || languages[aliases[name]];
			}
			/**
			*
			* @param {string|string[]} aliasList - single alias or list of aliases
			* @param {{languageName: string}} opts
			*/
			function registerAliases(aliasList, { languageName }) {
				if (typeof aliasList === "string") aliasList = [aliasList];
				aliasList.forEach((alias) => {
					aliases[alias.toLowerCase()] = languageName;
				});
			}
			/**
			* Determines if a given language has auto-detection enabled
			* @param {string} name - name of the language
			*/
			function autoDetection(name) {
				const lang = getLanguage(name);
				return lang && !lang.disableAutodetect;
			}
			/**
			* Upgrades the old highlightBlock plugins to the new
			* highlightElement API
			* @param {HLJSPlugin} plugin
			*/
			function upgradePluginAPI(plugin) {
				if (plugin["before:highlightBlock"] && !plugin["before:highlightElement"]) plugin["before:highlightElement"] = (data) => {
					plugin["before:highlightBlock"](Object.assign({ block: data.el }, data));
				};
				if (plugin["after:highlightBlock"] && !plugin["after:highlightElement"]) plugin["after:highlightElement"] = (data) => {
					plugin["after:highlightBlock"](Object.assign({ block: data.el }, data));
				};
			}
			/**
			* @param {HLJSPlugin} plugin
			*/
			function addPlugin(plugin) {
				upgradePluginAPI(plugin);
				plugins.push(plugin);
			}
			/**
			* @param {HLJSPlugin} plugin
			*/
			function removePlugin(plugin) {
				const index = plugins.indexOf(plugin);
				if (index !== -1) plugins.splice(index, 1);
			}
			/**
			*
			* @param {PluginEvent} event
			* @param {any} args
			*/
			function fire(event, args) {
				const cb = event;
				plugins.forEach(function(plugin) {
					if (plugin[cb]) plugin[cb](args);
				});
			}
			/**
			* DEPRECATED
			* @param {HighlightedHTMLElement} el
			*/
			function deprecateHighlightBlock(el) {
				deprecated("10.7.0", "highlightBlock will be removed entirely in v12.0");
				deprecated("10.7.0", "Please use highlightElement now.");
				return highlightElement(el);
			}
			Object.assign(hljs, {
				highlight,
				highlightAuto,
				highlightAll,
				highlightElement,
				highlightBlock: deprecateHighlightBlock,
				configure,
				initHighlighting,
				initHighlightingOnLoad,
				registerLanguage,
				unregisterLanguage,
				listLanguages,
				getLanguage,
				registerAliases,
				autoDetection,
				inherit,
				addPlugin,
				removePlugin
			});
			hljs.debugMode = function() {
				SAFE_MODE = false;
			};
			hljs.safeMode = function() {
				SAFE_MODE = true;
			};
			hljs.versionString = version;
			hljs.regex = {
				concat,
				lookahead,
				either,
				optional,
				anyNumberOfTimes
			};
			for (const key in MODES) if (typeof MODES[key] === "object") deepFreeze(MODES[key]);
			Object.assign(hljs, MODES);
			return hljs;
		};
		var highlight = HLJS({});
		highlight.newInstance = () => HLJS({});
		module.exports = highlight;
		highlight.HighlightJS = highlight;
		highlight.default = highlight;
	})))())).default;
	// ../../../../shader-tutorial/course05/node_modules/highlight.js/es/languages/glsl.js
	function glsl(hljs) {
		return {
			name: "GLSL",
			keywords: {
				keyword: "break continue discard do else for if return while switch case default attribute binding buffer ccw centroid centroid varying coherent column_major const cw depth_any depth_greater depth_less depth_unchanged early_fragment_tests equal_spacing flat fractional_even_spacing fractional_odd_spacing highp in index inout invariant invocations isolines layout line_strip lines lines_adjacency local_size_x local_size_y local_size_z location lowp max_vertices mediump noperspective offset origin_upper_left out packed patch pixel_center_integer point_mode points precise precision quads r11f_g11f_b10f r16 r16_snorm r16f r16i r16ui r32f r32i r32ui r8 r8_snorm r8i r8ui readonly restrict rg16 rg16_snorm rg16f rg16i rg16ui rg32f rg32i rg32ui rg8 rg8_snorm rg8i rg8ui rgb10_a2 rgb10_a2ui rgba16 rgba16_snorm rgba16f rgba16i rgba16ui rgba32f rgba32i rgba32ui rgba8 rgba8_snorm rgba8i rgba8ui row_major sample shared smooth std140 std430 stream triangle_strip triangles triangles_adjacency uniform varying vertices volatile writeonly",
				type: "atomic_uint bool bvec2 bvec3 bvec4 dmat2 dmat2x2 dmat2x3 dmat2x4 dmat3 dmat3x2 dmat3x3 dmat3x4 dmat4 dmat4x2 dmat4x3 dmat4x4 double dvec2 dvec3 dvec4 float iimage1D iimage1DArray iimage2D iimage2DArray iimage2DMS iimage2DMSArray iimage2DRect iimage3D iimageBuffer iimageCube iimageCubeArray image1D image1DArray image2D image2DArray image2DMS image2DMSArray image2DRect image3D imageBuffer imageCube imageCubeArray int isampler1D isampler1DArray isampler2D isampler2DArray isampler2DMS isampler2DMSArray isampler2DRect isampler3D isamplerBuffer isamplerCube isamplerCubeArray ivec2 ivec3 ivec4 mat2 mat2x2 mat2x3 mat2x4 mat3 mat3x2 mat3x3 mat3x4 mat4 mat4x2 mat4x3 mat4x4 sampler1D sampler1DArray sampler1DArrayShadow sampler1DShadow sampler2D sampler2DArray sampler2DArrayShadow sampler2DMS sampler2DMSArray sampler2DRect sampler2DRectShadow sampler2DShadow sampler3D samplerBuffer samplerCube samplerCubeArray samplerCubeArrayShadow samplerCubeShadow image1D uimage1DArray uimage2D uimage2DArray uimage2DMS uimage2DMSArray uimage2DRect uimage3D uimageBuffer uimageCube uimageCubeArray uint usampler1D usampler1DArray usampler2D usampler2DArray usampler2DMS usampler2DMSArray usampler2DRect usampler3D samplerBuffer usamplerCube usamplerCubeArray uvec2 uvec3 uvec4 vec2 vec3 vec4 void",
				built_in: "gl_MaxAtomicCounterBindings gl_MaxAtomicCounterBufferSize gl_MaxClipDistances gl_MaxClipPlanes gl_MaxCombinedAtomicCounterBuffers gl_MaxCombinedAtomicCounters gl_MaxCombinedImageUniforms gl_MaxCombinedImageUnitsAndFragmentOutputs gl_MaxCombinedTextureImageUnits gl_MaxComputeAtomicCounterBuffers gl_MaxComputeAtomicCounters gl_MaxComputeImageUniforms gl_MaxComputeTextureImageUnits gl_MaxComputeUniformComponents gl_MaxComputeWorkGroupCount gl_MaxComputeWorkGroupSize gl_MaxDrawBuffers gl_MaxFragmentAtomicCounterBuffers gl_MaxFragmentAtomicCounters gl_MaxFragmentImageUniforms gl_MaxFragmentInputComponents gl_MaxFragmentInputVectors gl_MaxFragmentUniformComponents gl_MaxFragmentUniformVectors gl_MaxGeometryAtomicCounterBuffers gl_MaxGeometryAtomicCounters gl_MaxGeometryImageUniforms gl_MaxGeometryInputComponents gl_MaxGeometryOutputComponents gl_MaxGeometryOutputVertices gl_MaxGeometryTextureImageUnits gl_MaxGeometryTotalOutputComponents gl_MaxGeometryUniformComponents gl_MaxGeometryVaryingComponents gl_MaxImageSamples gl_MaxImageUnits gl_MaxLights gl_MaxPatchVertices gl_MaxProgramTexelOffset gl_MaxTessControlAtomicCounterBuffers gl_MaxTessControlAtomicCounters gl_MaxTessControlImageUniforms gl_MaxTessControlInputComponents gl_MaxTessControlOutputComponents gl_MaxTessControlTextureImageUnits gl_MaxTessControlTotalOutputComponents gl_MaxTessControlUniformComponents gl_MaxTessEvaluationAtomicCounterBuffers gl_MaxTessEvaluationAtomicCounters gl_MaxTessEvaluationImageUniforms gl_MaxTessEvaluationInputComponents gl_MaxTessEvaluationOutputComponents gl_MaxTessEvaluationTextureImageUnits gl_MaxTessEvaluationUniformComponents gl_MaxTessGenLevel gl_MaxTessPatchComponents gl_MaxTextureCoords gl_MaxTextureImageUnits gl_MaxTextureUnits gl_MaxVaryingComponents gl_MaxVaryingFloats gl_MaxVaryingVectors gl_MaxVertexAtomicCounterBuffers gl_MaxVertexAtomicCounters gl_MaxVertexAttribs gl_MaxVertexImageUniforms gl_MaxVertexOutputComponents gl_MaxVertexOutputVectors gl_MaxVertexTextureImageUnits gl_MaxVertexUniformComponents gl_MaxVertexUniformVectors gl_MaxViewports gl_MinProgramTexelOffset gl_BackColor gl_BackLightModelProduct gl_BackLightProduct gl_BackMaterial gl_BackSecondaryColor gl_ClipDistance gl_ClipPlane gl_ClipVertex gl_Color gl_DepthRange gl_EyePlaneQ gl_EyePlaneR gl_EyePlaneS gl_EyePlaneT gl_Fog gl_FogCoord gl_FogFragCoord gl_FragColor gl_FragCoord gl_FragData gl_FragDepth gl_FrontColor gl_FrontFacing gl_FrontLightModelProduct gl_FrontLightProduct gl_FrontMaterial gl_FrontSecondaryColor gl_GlobalInvocationID gl_InstanceID gl_InvocationID gl_Layer gl_LightModel gl_LightSource gl_LocalInvocationID gl_LocalInvocationIndex gl_ModelViewMatrix gl_ModelViewMatrixInverse gl_ModelViewMatrixInverseTranspose gl_ModelViewMatrixTranspose gl_ModelViewProjectionMatrix gl_ModelViewProjectionMatrixInverse gl_ModelViewProjectionMatrixInverseTranspose gl_ModelViewProjectionMatrixTranspose gl_MultiTexCoord0 gl_MultiTexCoord1 gl_MultiTexCoord2 gl_MultiTexCoord3 gl_MultiTexCoord4 gl_MultiTexCoord5 gl_MultiTexCoord6 gl_MultiTexCoord7 gl_Normal gl_NormalMatrix gl_NormalScale gl_NumSamples gl_NumWorkGroups gl_ObjectPlaneQ gl_ObjectPlaneR gl_ObjectPlaneS gl_ObjectPlaneT gl_PatchVerticesIn gl_Point gl_PointCoord gl_PointSize gl_Position gl_PrimitiveID gl_PrimitiveIDIn gl_ProjectionMatrix gl_ProjectionMatrixInverse gl_ProjectionMatrixInverseTranspose gl_ProjectionMatrixTranspose gl_SampleID gl_SampleMask gl_SampleMaskIn gl_SamplePosition gl_SecondaryColor gl_TessCoord gl_TessLevelInner gl_TessLevelOuter gl_TexCoord gl_TextureEnvColor gl_TextureMatrix gl_TextureMatrixInverse gl_TextureMatrixInverseTranspose gl_TextureMatrixTranspose gl_Vertex gl_VertexID gl_ViewportIndex gl_WorkGroupID gl_WorkGroupSize gl_in gl_out EmitStreamVertex EmitVertex EndPrimitive EndStreamPrimitive abs acos acosh all any asin asinh atan atanh atomicAdd atomicAnd atomicCompSwap atomicCounter atomicCounterDecrement atomicCounterIncrement atomicExchange atomicMax atomicMin atomicOr atomicXor barrier bitCount bitfieldExtract bitfieldInsert bitfieldReverse ceil clamp cos cosh cross dFdx dFdy degrees determinant distance dot equal exp exp2 faceforward findLSB findMSB floatBitsToInt floatBitsToUint floor fma fract frexp ftransform fwidth greaterThan greaterThanEqual groupMemoryBarrier imageAtomicAdd imageAtomicAnd imageAtomicCompSwap imageAtomicExchange imageAtomicMax imageAtomicMin imageAtomicOr imageAtomicXor imageLoad imageSize imageStore imulExtended intBitsToFloat interpolateAtCentroid interpolateAtOffset interpolateAtSample inverse inversesqrt isinf isnan ldexp length lessThan lessThanEqual log log2 matrixCompMult max memoryBarrier memoryBarrierAtomicCounter memoryBarrierBuffer memoryBarrierImage memoryBarrierShared min mix mod modf noise1 noise2 noise3 noise4 normalize not notEqual outerProduct packDouble2x32 packHalf2x16 packSnorm2x16 packSnorm4x8 packUnorm2x16 packUnorm4x8 pow radians reflect refract round roundEven shadow1D shadow1DLod shadow1DProj shadow1DProjLod shadow2D shadow2DLod shadow2DProj shadow2DProjLod sign sin sinh smoothstep sqrt step tan tanh texelFetch texelFetchOffset texture texture1D texture1DLod texture1DProj texture1DProjLod texture2D texture2DLod texture2DProj texture2DProjLod texture3D texture3DLod texture3DProj texture3DProjLod textureCube textureCubeLod textureGather textureGatherOffset textureGatherOffsets textureGrad textureGradOffset textureLod textureLodOffset textureOffset textureProj textureProjGrad textureProjGradOffset textureProjLod textureProjLodOffset textureProjOffset textureQueryLevels textureQueryLod textureSize transpose trunc uaddCarry uintBitsToFloat umulExtended unpackDouble2x32 unpackHalf2x16 unpackSnorm2x16 unpackSnorm4x8 unpackUnorm2x16 unpackUnorm4x8 usubBorrow",
				literal: "true false"
			},
			illegal: "\"",
			contains: [
				hljs.C_LINE_COMMENT_MODE,
				hljs.C_BLOCK_COMMENT_MODE,
				hljs.C_NUMBER_MODE,
				{
					className: "meta",
					begin: "#",
					end: "$"
				}
			]
		};
	}
	// src/course04-final.frag?raw
	var course04_final_default = "void main() {\n  vec2 center = vec2(0.5, 0.5);\n  vec2 offset = gl_FragCoord.xy - center * uResolution;\n  float d = length(offset / uResolution.y);\n  float radius = 0.42;\n  float feather = 0.15;\n\n  vec3 gold = vec3(1.0, 0.90, 0.62);\n  vec3 coral = vec3(1.0, 0.46, 0.34);\n  vec3 plum = vec3(0.17, 0.08, 0.22);\n\n  float t = clamp(d / radius, 0.0, 1.0);\n  vec3 disk = mix(gold, coral, t);\n\n  float edge = smoothstep(radius - feather, radius, d);\n  outColor = vec4(mix(disk, plum, edge), 1.0);\n}\n";
	// src/orbit.frag?raw
	var orbit_default = "void main() {\n  float phase = uTime * 0.8;\n  float orbitRadius = 0.19;\n  vec2 center = vec2(0.5) + orbitRadius * vec2(cos(phase), sin(phase));\n  vec2 offset = gl_FragCoord.xy - center * uResolution;\n  float d = length(offset / uResolution.y);\n  float radius = 0.24 + 0.05 * sin(2.0 * phase);\n  float feather = 0.09;\n\n  vec3 gold = vec3(1.0, 0.90, 0.62);\n  vec3 coral = vec3(1.0, 0.46, 0.34);\n  vec3 plum = vec3(0.17, 0.08, 0.22);\n\n  float t = clamp(d / radius, 0.0, 1.0);\n  vec3 disk = mix(gold, coral, t);\n\n  float edge = smoothstep(radius - feather, radius, d);\n  vec3 color = mix(disk, plum, edge);\n  vec2 uv = gl_FragCoord.xy / uResolution;\n  float pixel = 1.0 / uResolution.y;\n  float track = abs(length(uv - 0.5) - orbitRadius);\n  color = mix(color, vec3(0.9), 0.28 * (1.0 - smoothstep(0.0, 1.2 * pixel, track)));\n  float marker = 1.0 - smoothstep(0.008, 0.008 + pixel, d);\n  outColor = vec4(mix(color, plum, marker), 1.0);\n}\n";
	// src/spotlight.frag?raw
	var spotlight_default = "void main() {\n  vec2 center = uMouse;\n  vec2 offset = gl_FragCoord.xy - center * uResolution;\n  float d = length(offset / uResolution.y);\n  float radius = 0.42 + 0.05 * sin(uTime);\n  float feather = 0.15;\n\n  vec3 gold = vec3(1.0, 0.90, 0.62);\n  vec3 coral = vec3(1.0, 0.46, 0.34);\n  vec3 plum = vec3(0.17, 0.08, 0.22);\n\n  float t = clamp(d / radius, 0.0, 1.0);\n  vec3 disk = mix(gold, coral, t);\n\n  float edge = smoothstep(radius - feather, radius, d);\n  outColor = vec4(mix(disk, plum, edge), 1.0);\n}\n";
	// src/presentation.ts
	function localize(chinese, english) {
		return document.documentElement.lang === "en" ? english : chinese;
	}
	var stage = document.querySelector(".stage");
	var trailHistory = [];
	stage.addEventListener("pointermove", (event) => {
		const bounds = stage.getBoundingClientRect();
		const current = {
			x: event.clientX - bounds.left,
			y: event.clientY - bounds.top,
			time: event.timeStamp
		};
		trailHistory = trailHistory.filter((point) => current.time - point.time < 350);
		trailHistory.push(current);
		const middle = trailHistory.find((point) => current.time - point.time <= 120) ?? current;
		for (const [prefix, point] of [
			["", current],
			["mid-", middle],
			["tail-", trailHistory[0]]
		]) {
			stage.style.setProperty("--" + prefix + "x", point.x + "px");
			stage.style.setProperty("--" + prefix + "y", point.y + "px");
		}
	});
	stage.addEventListener("pointerleave", () => {
		trailHistory = [];
		for (const key of [
			"x",
			"y",
			"mid-x",
			"mid-y",
			"tail-x",
			"tail-y"
		]) stage.style.removeProperty("--" + key);
	});
	var button = document.querySelector("#fullscreen");
	function syncFullscreen() {
		button.hidden = !document.fullscreenEnabled || Boolean(document.fullscreenElement);
	}
	function enterFullscreen() {
		if (document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {
			button.textContent = localize("请在浏览器中打开以使用全屏", "Open in a browser to use fullscreen");
		});
	}
	button.addEventListener("click", enterFullscreen);
	document.addEventListener("fullscreenchange", syncFullscreen);
	document.addEventListener("keydown", (event) => {
		if (event.key.toLowerCase() === "f" && !event.metaKey && !event.ctrlKey && !event.altKey && !(event.target instanceof Element && event.target.closest("textarea, input, [contenteditable=true]"))) enterFullscreen();
	});
	syncFullscreen();
	var deck = document.querySelector("main");
	var result = document.querySelector("#result");
	var counter = document.querySelector("#counter");
	var previous = document.querySelector("#previous");
	var next = document.querySelector("#next");
	var canvas = result.querySelector("canvas");
	var mouseX = .5;
	var mouseY = .5;
	function moveLight(event) {
		const bounds = event.currentTarget.getBoundingClientRect();
		mouseX = (event.clientX - bounds.left) / bounds.width;
		mouseY = 1 - (event.clientY - bounds.top) / bounds.height;
	}
	canvas.addEventListener("pointermove", moveLight);
	canvas.addEventListener("pointerdown", moveLight);
	function createRenderer(canvas, source, header) {
		const gl = canvas.getContext("webgl2", { alpha: false });
		if (!gl) throw new Error(localize("此演示需要 WebGL 2。", "This demo requires WebGL 2."));
		const oldProgram = gl.getParameter(gl.CURRENT_PROGRAM);
		const program = makeProgram(gl, source, void 0, header);
		gl.useProgram(program);
		if (oldProgram) gl.deleteProgram(oldProgram);
		const resolution = gl.getUniformLocation(program, "uResolution");
		const time = gl.getUniformLocation(program, "uTime");
		const mouse = gl.getUniformLocation(program, "uMouse");
		return (seconds) => {
			const size = Math.max(1, Math.round(canvas.getBoundingClientRect().width * window.devicePixelRatio));
			if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
			gl.viewport(0, 0, size, size);
			gl.uniform2f(resolution, size, size);
			gl.uniform1f(time, seconds);
			gl.uniform2f(mouse, mouseX, mouseY);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		};
	}
	var draw;
	var frame = 0;
	var recap = document.querySelector("#recap");
	var uniformSlide = document.querySelector("#uniform");
	var uniformValues = uniformSlide.querySelectorAll("[data-time]");
	var uniformCaption = uniformSlide.querySelector("figcaption");
	var uniformClockRunning = false;
	function showUniformDraw(running) {
		cancelAnimationFrame(frame);
		uniformClockRunning = running;
		uniformCaption.textContent = running ? localize("每帧绘制前更新 uTime，同一帧的所有片元都读到相同的时间。", "Update uTime before each frame. All fragments in that frame read the same time.") : localize("本次绘制：程序把时间设为 1.00 秒。", "For this draw, the program sets the time to 1.00 second.");
		const start = performance.now();
		function update(now) {
			const seconds = (1 + (now - start) / 1e3).toFixed(2);
			uniformValues.forEach((value) => {
				value.textContent = seconds;
			});
			if (running) frame = requestAnimationFrame(update);
		}
		update(start);
	}
	core_default.registerLanguage("glsl", glsl);
	var recapEditor = recap.querySelector("textarea");
	var uniformDeclarations = "uniform float uTime;\nuniform vec2 uMouse;\n\n";
	var explicitUniformHeader = fragmentHeader.replace("uniform float uTime;", "").replace("uniform vec2 uMouse;", "");
	var recapStage = 0;
	var recapDrafts = [course04_final_default.trimEnd()];
	var recapCanvas = recap.querySelector("canvas");
	recapCanvas.addEventListener("pointermove", moveLight);
	recapCanvas.addEventListener("pointerdown", moveLight);
	function setupEditor(slide) {
		const preview = slide.querySelector("canvas");
		const input = slide.querySelector("textarea");
		const code = slide.querySelector("code");
		const message = slide.querySelector(".code-panel output");
		function highlight() {
			code.innerHTML = core_default.highlight(input.value, { language: "glsl" }).value + "\n";
		}
		highlight();
		input.addEventListener("input", highlight);
		input.addEventListener("scroll", () => {
			code.style.top = -input.scrollTop + "px";
			code.style.left = -input.scrollLeft + "px";
		});
		let draw;
		let startedAt;
		function refresh() {
			draw?.(startedAt === void 0 ? 0 : (performance.now() - startedAt) / 1e3);
		}
		function resetPreview() {
			cancelAnimationFrame(frame);
			startedAt = void 0;
			draw = createRenderer(preview, course04_final_default);
			refresh();
			message.textContent = "";
			recap.querySelector("figcaption").textContent = localize("径向渐变与羽化", "Radial gradient and feathered edge");
		}
		function run() {
			try {
				draw = createRenderer(preview, input.value, recapStage > 0 ? explicitUniformHeader : void 0);
				cancelAnimationFrame(frame);
				startedAt = performance.now();
				message.textContent = "";
				if (recapStage === 2) recap.querySelector("figcaption").textContent = localize("鼠标控制圆心，时间控制半径", "The mouse sets the center. Time changes the radius.");
				function animate() {
					refresh();
					frame = requestAnimationFrame(animate);
				}
				animate();
			} catch (error) {
				message.textContent = String(error);
			}
		}
		slide.querySelector("button").addEventListener("click", run);
		new ResizeObserver(() => {
			if (!slide.hidden) refresh();
		}).observe(preview);
		return { resetPreview };
	}
	recapEditor.value = recapDrafts[0];
	var recapPanel = setupEditor(recap);
	function setRecapStage(stage) {
		if (stage === recapStage) return;
		if (recapDrafts[recapStage] !== recapEditor.value) {
			recapDrafts.splice(recapStage + 1);
			recapDrafts[recapStage] = recapEditor.value;
		}
		if (stage === 1) recapDrafts[1] ??= uniformDeclarations + recapDrafts[0];
		if (stage === 2) {
			recapDrafts[2] ??= recapDrafts[1].replace(/(vec2\s+center\s*=)[^;]+;/, "$1 uMouse;").replace(/(float\s+radius\s*=)[^;]+;/, "$1 0.42 + 0.05 * sin(uTime);");
			mouseX = mouseY = .5;
		}
		const steppingBack = stage < recapStage;
		recapStage = stage;
		recapEditor.value = recapDrafts[stage];
		recap.classList.toggle("show-uniforms", stage === 1);
		recap.classList.toggle("use-uniforms", stage === 2);
		recapEditor.scrollTop = recapEditor.scrollLeft = 0;
		recapEditor.dispatchEvent(new Event("input"));
		if (steppingBack) recapPanel.resetPreview();
	}
	var inputs = document.querySelector("#inputs");
	var ticks = Array.from(inputs.querySelectorAll(".timeline li"));
	var mouseField = inputs.querySelector("#mouse-field");
	var crosshair = inputs.querySelector("#mouse-crosshair");
	var coordinates = inputs.querySelector("#coordinates");
	function setMousePosition(x, y) {
		crosshair.style.left = x * 100 + "%";
		crosshair.style.top = (1 - y) * 100 + "%";
		coordinates.textContent = "(" + x.toFixed(2) + ", " + y.toFixed(2) + ")";
	}
	function trackMouse(event) {
		const bounds = mouseField.getBoundingClientRect();
		const clamp = (v) => Math.min(1, Math.max(0, v));
		setMousePosition(clamp((event.clientX - bounds.left) / bounds.width), clamp(1 - (event.clientY - bounds.top) / bounds.height));
	}
	mouseField.addEventListener("pointermove", trackMouse);
	mouseField.addEventListener("pointerdown", trackMouse);
	function startInputDemo() {
		setMousePosition(.5, .5);
		const start = performance.now();
		function tick(now) {
			const active = Math.floor((now - start) / 800) % ticks.length;
			ticks.forEach((tick, index) => tick.classList.toggle("active", index === active));
			frame = requestAnimationFrame(tick);
		}
		tick(start);
	}
	var sine = document.querySelector("#sine");
	var phase = sine.querySelector("input");
	var effect = sine.querySelector("#sine-effect");
	var expression = effect.querySelector("textarea");
	var sineCanvas = effect.querySelector("canvas");
	var marker = sine.querySelector("#sample");
	var tau = 2 * Math.PI;
	function plotWave(selector, fn) {
		const points = Array.from({ length: 161 }, (_, i) => 40 + 2 * i + "," + (135 - 75 * fn(tau * i / 160)));
		sine.querySelector(selector).setAttribute("points", points.join(" "));
	}
	plotWave("#wave", Math.sin);
	plotWave("#cos-wave", Math.cos);
	var cosineMarker = sine.querySelector("#cos-sample");
	var drawSine;
	function updatePhase() {
		const fraction = phase.valueAsNumber / 400;
		const angle = tau * fraction;
		const value = Math.sin(angle);
		marker.setAttribute("cx", String(40 + 320 * fraction));
		marker.setAttribute("cy", String(135 - 75 * value));
		cosineMarker.setAttribute("cx", String(40 + 320 * fraction));
		cosineMarker.setAttribute("cy", String(135 - 75 * Math.cos(angle)));
		sine.querySelector("#sine-value").textContent = "x = " + (fraction * 2).toFixed(2) + "π　 sin = " + Number(value.toFixed(2)).toFixed(2) + "　 cos = " + Number(Math.cos(angle).toFixed(2)).toFixed(2);
		if (!effect.hidden) drawSine?.(angle);
	}
	function runSine() {
		try {
			drawSine = createRenderer(sineCanvas, course04_final_default.replace("float radius = 0.42;", () => expression.value));
			effect.querySelector("output").textContent = "";
			updatePhase();
		} catch (error) {
			effect.querySelector("output").textContent = String(error);
		}
	}
	function highlightSine() {
		effect.querySelector("code").innerHTML = core_default.highlight(expression.value, { language: "glsl" }).value;
	}
	expression.addEventListener("input", highlightSine);
	expression.addEventListener("scroll", () => {
		const code = effect.querySelector("code");
		code.style.left = -expression.scrollLeft + "px";
		code.style.top = -expression.scrollTop + "px";
	});
	highlightSine();
	phase.addEventListener("input", updatePhase);
	effect.querySelector("button").addEventListener("click", runSine);
	function revealSine(show) {
		effect.hidden = !show;
		sine.querySelector("#sine-intro").hidden = show;
		if (show && !drawSine) runSine();
		else updatePhase();
	}
	new ResizeObserver(() => {
		if (!sine.hidden && !effect.hidden) updatePhase();
	}).observe(sineCanvas);
	var summary = document.querySelector("#summary");
	var drawOrbit;
	var views = [
		"cover",
		"result",
		"inputs",
		"uniform",
		"recap",
		"sine",
		"summary"
	];
	var labels = [
		localize("第五集封面", "Lesson 5 cover"),
		localize("第五集最终效果", "Lesson 5 preview"),
		localize("时间与鼠标位置", "Time and mouse position"),
		localize("用 uniform 传值", "Passing a uniform"),
		localize("Shader 里使用 Uniform", "Using uniforms in the shader"),
		localize("sin() 与 cos() 的周期变化", "How sin() and cos() repeat"),
		localize("小结", "Recap")
	];
	var embedded = new URLSearchParams(location.search).has("embed");
	var initialSlide = Math.min(Number(/^#slide-(\d+)$/.exec(location.hash)?.[1] ?? 0), views.length - 1);
	document.documentElement.classList.toggle("embedded", embedded);
	var index = 0;
	function showSlide(target) {
		if (target < 0 || target >= views.length || target === index) return;
		index = target;
		deck.dataset.view = views[index];
		deck.setAttribute("aria-label", labels[index]);
		result.hidden = index !== 1;
		inputs.hidden = index !== 2;
		uniformSlide.hidden = index !== 3;
		recap.hidden = index !== 4;
		sine.hidden = index !== 5;
		summary.hidden = index !== 6;
		if (!sine.hidden) {
			phase.value = "100";
			revealSine(false);
		}
		counter.hidden = previous.hidden = index === 0;
		counter.textContent = String(index).padStart(2, "0") + "/" + String(views.length - 1).padStart(2, "0");
		next.hidden = index === views.length - 1;
		cancelAnimationFrame(frame);
		if (!inputs.hidden) startInputDemo();
		if (!recap.hidden) {
			if (recapStage === 0) recapPanel.resetPreview();
			else setRecapStage(0);
		}
		if (!uniformSlide.hidden) showUniformDraw(false);
		if (!result.hidden || !summary.hidden) {
			mouseX = mouseY = .5;
			try {
				const render = summary.hidden ? draw ??= createRenderer(canvas, spotlight_default) : drawOrbit ??= createRenderer(summary.querySelector("canvas"), orbit_default);
				const start = performance.now();
				function animate(now) {
					render((now - start) / 1e3);
					frame = requestAnimationFrame(animate);
				}
				animate(start);
			} catch (error) {
				(summary.hidden ? result : summary).querySelector("output").textContent = String(error);
			}
		}
	}
	function step(direction) {
		if (!recap.hidden && recapStage + direction >= 0 && recapStage + direction <= 2) {
			setRecapStage(recapStage + direction);
			return;
		}
		if (!uniformSlide.hidden && uniformClockRunning !== direction > 0) {
			showUniformDraw(direction > 0);
			return;
		}
		if (!sine.hidden && effect.hidden === direction > 0) {
			revealSine(direction > 0);
			return;
		}
		if (embedded) return;
		const fromSummary = !summary.hidden;
		const fromSine = !sine.hidden;
		const fromRecap = !recap.hidden;
		showSlide(index + direction);
		if (fromSummary && direction < 0) revealSine(true);
		if (fromSine && direction < 0) {
			setRecapStage(1);
			setRecapStage(2);
		}
		if (fromRecap && direction < 0) showUniformDraw(true);
	}
	next.addEventListener("click", () => showSlide(index + 1));
	previous.addEventListener("click", () => showSlide(index - 1));
	deck.addEventListener("click", (event) => {
		if (event.target instanceof Element && event.target.closest("canvas, .code-panel pre, button, #mouse-field, label, input, textarea")) return;
		step(1);
	});
	document.addEventListener("keydown", (event) => {
		if (event.target instanceof Element && event.target.closest("button, input, textarea, [contenteditable=true]")) return;
		if ([
			"ArrowRight",
			"ArrowLeft",
			" "
		].includes(event.key)) {
			event.preventDefault();
			step(event.key === "ArrowLeft" ? -1 : 1);
		}
	});
	showSlide(initialSlide);
})();

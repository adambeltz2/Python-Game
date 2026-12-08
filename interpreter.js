/*
 * A small, friendly Python interpreter for Deep Salvage.
 *
 * It understands a teaching-sized subset of Python:
 *   numbers, strings, True/False/None, variables, + - * / // %
 *   comparisons, and/or/not, if/elif/else, while, for ... in range(),
 *   def with parameters and return, comments.
 *
 * Program execution yields to the host on every game action, so the page
 * can animate the drone one move at a time.
 */
(function (root) {
  'use strict';

  class PyError extends Error {
    constructor(message, line) {
      super(message);
      this.name = 'PyError';
      this.pyLine = line;
    }
  }

  const KEYWORDS = new Set([
    'if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return',
    'break', 'continue', 'pass', 'and', 'or', 'not', 'True', 'False', 'None'
  ]);
  const TWO_CHAR = ['==', '!=', '<=', '>=', '//', '**', '+=', '-=', '*=', '/='];
  const ONE_CHAR = '+-*/%<>=(),:.[]';

  /* ------------------------------------------------------------------ */
  /* Tokenizer                                                           */
  /* ------------------------------------------------------------------ */

  function tokenize(src) {
    const text = String(src == null ? '' : src).replace(/\r\n?/g, '\n').replace(/\t/g, '    ');
    const lines = text.split('\n');
    const toks = [];
    const indents = [0];

    for (let ln = 0; ln < lines.length; ln++) {
      const lineNo = ln + 1;
      const line = lines[ln];

      let i = 0;
      while (i < line.length && line[i] === ' ') i++;
      const rest = line.slice(i);
      const trimmed = rest.trim();
      if (trimmed === '' || trimmed.charAt(0) === '#') continue;

      const ind = i;
      const top = indents[indents.length - 1];
      if (ind > top) {
        indents.push(ind);
        toks.push({ t: 'indent', line: lineNo });
      } else if (ind < top) {
        while (indents.length > 1 && ind < indents[indents.length - 1]) {
          indents.pop();
          toks.push({ t: 'dedent', line: lineNo });
        }
        if (ind !== indents[indents.length - 1]) {
          throw new PyError('This line is indented a strange amount. Use 4 spaces for each step in.', lineNo);
        }
      }

      let j = 0;
      while (j < rest.length) {
        const ch = rest[j];

        if (ch === ' ') { j++; continue; }
        if (ch === '#') break;

        if (ch >= '0' && ch <= '9') {
          let k = j;
          while (k < rest.length && rest[k] >= '0' && rest[k] <= '9') k++;
          if (rest[k] === '.' && rest[k + 1] >= '0' && rest[k + 1] <= '9') {
            k++;
            while (k < rest.length && rest[k] >= '0' && rest[k] <= '9') k++;
          }
          toks.push({ t: 'num', v: parseFloat(rest.slice(j, k)), line: lineNo });
          j = k;
          continue;
        }

        if (ch === '"' || ch === "'") {
          let k = j + 1;
          let out = '';
          while (k < rest.length && rest[k] !== ch) {
            if (rest[k] === '\\' && k + 1 < rest.length) { out += rest[k + 1]; k += 2; continue; }
            out += rest[k];
            k++;
          }
          if (k >= rest.length) throw new PyError('This text is missing its closing quote.', lineNo);
          toks.push({ t: 'str', v: out, line: lineNo });
          j = k + 1;
          continue;
        }

        if (/[A-Za-z_]/.test(ch)) {
          let k = j;
          while (k < rest.length && /[A-Za-z0-9_]/.test(rest[k])) k++;
          const word = rest.slice(j, k);
          toks.push({ t: KEYWORDS.has(word) ? 'kw' : 'name', v: word, line: lineNo });
          j = k;
          continue;
        }

        const two = rest.slice(j, j + 2);
        if (TWO_CHAR.indexOf(two) !== -1) {
          toks.push({ t: 'op', v: two, line: lineNo });
          j += 2;
          continue;
        }
        if (ONE_CHAR.indexOf(ch) !== -1) {
          toks.push({ t: 'op', v: ch, line: lineNo });
          j++;
          continue;
        }

        throw new PyError('I do not recognise the character "' + ch + '".', lineNo);
      }

      toks.push({ t: 'nl', line: lineNo });
    }

    while (indents.length > 1) {
      indents.pop();
      toks.push({ t: 'dedent', line: lines.length });
    }
    toks.push({ t: 'eof', line: lines.length });
    return toks;
  }

  /* ------------------------------------------------------------------ */
  /* Parser                                                              */
  /* ------------------------------------------------------------------ */

  function describe(tk) {
    if (!tk) return 'the end of the program';
    if (tk.t === 'nl') return 'the end of the line';
    if (tk.t === 'eof') return 'the end of the program';
    if (tk.t === 'indent') return 'an indent';
    if (tk.t === 'dedent') return 'a dedent';
    return '"' + tk.v + '"';
  }

  class Parser {
    constructor(toks) { this.toks = toks; this.i = 0; }

    peek(k) { return this.toks[this.i + (k || 0)]; }
    next() { return this.toks[this.i++]; }
    atEnd() { return this.peek().t === 'eof'; }
    is(t, v) {
      const tk = this.peek();
      if (!tk || tk.t !== t) return false;
      return v === undefined ? true : tk.v === v;
    }
    expect(t, v, msg) {
      if (this.is(t, v)) return this.next();
      const tk = this.peek();
      throw new PyError(msg || ('Expected ' + (v || t) + ' but found ' + describe(tk) + '.'), tk ? tk.line : 0);
    }

    parseProgram() {
      const body = [];
      while (!this.atEnd()) {
        if (this.is('dedent')) { this.next(); continue; }
        if (this.is('nl')) { this.next(); continue; }
        body.push(this.parseStatement());
      }
      return body;
    }

    parseStatement() {
      const tk = this.peek();
      if (tk.t === 'kw') {
        if (tk.v === 'if') return this.parseIf('if');
        if (tk.v === 'while') return this.parseWhile();
        if (tk.v === 'for') return this.parseFor();
        if (tk.v === 'def') return this.parseDef();
      }
      const stmt = this.parseSimple();
      this.expect('nl', undefined, 'I expected the line to end here.');
      return stmt;
    }

    parseSuite() {
      if (this.is('nl')) {
        this.next();
        this.expect('indent', undefined, 'I expected an indented block (4 spaces) under this line.');
        const body = [];
        while (!this.is('dedent') && !this.atEnd()) body.push(this.parseStatement());
        if (this.is('dedent')) this.next();
        return body;
      }
      const stmt = this.parseSimple();
      this.expect('nl', undefined, 'I expected the line to end here.');
      return [stmt];
    }

    parseIf(keyword) {
      const tk = this.expect('kw', keyword);
      const cond = this.parseExpr();
      this.expect('op', ':', 'I expected ":" after the condition.');
      const body = this.parseSuite();
      let orelse = null;
      if (this.is('kw', 'elif')) {
        orelse = [this.parseIf('elif')];
      } else if (this.is('kw', 'else')) {
        this.next();
        this.expect('op', ':', 'I expected ":" after "else".');
        orelse = this.parseSuite();
      }
      return { type: 'If', cond, body, orelse, line: tk.line };
    }

    parseWhile() {
      const tk = this.expect('kw', 'while');
      const cond = this.parseExpr();
      this.expect('op', ':', 'I expected ":" after the condition.');
      const body = this.parseSuite();
      return { type: 'While', cond, body, line: tk.line };
    }

    parseFor() {
      const tk = this.expect('kw', 'for');
      const name = this.expect('name', undefined, 'I expected a variable name after "for".').v;
      this.expect('kw', 'in', 'I expected "in" after the loop variable.');
      const iter = this.parseExpr();
      this.expect('op', ':', 'I expected ":" after the loop.');
      const body = this.parseSuite();
      return { type: 'For', name, iter, body, line: tk.line };
    }

    parseDef() {
      const tk = this.expect('kw', 'def');
      const name = this.expect('name', undefined, 'I expected a function name after "def".').v;
      this.expect('op', '(', 'I expected "(" after the function name.');
      const params = [];
      if (!this.is('op', ')')) {
        for (;;) {
          params.push(this.expect('name', undefined, 'I expected a parameter name.').v);
          if (this.is('op', ',')) { this.next(); continue; }
          break;
        }
      }
      this.expect('op', ')', 'I expected ")" to close the parameter list.');
      this.expect('op', ':', 'I expected ":" after the function header.');
      const body = this.parseSuite();
      return { type: 'FunctionDef', name, params, body, line: tk.line };
    }

    parseSimple() {
      const tk = this.peek();
      const line = tk.line;

      if (tk.t === 'kw') {
        if (tk.v === 'return') {
          this.next();
          if (this.is('nl') || this.atEnd()) return { type: 'Return', value: null, line };
          return { type: 'Return', value: this.parseExpr(), line };
        }
        if (tk.v === 'break') { this.next(); return { type: 'Break', line }; }
        if (tk.v === 'continue') { this.next(); return { type: 'Continue', line }; }
        if (tk.v === 'pass') { this.next(); return { type: 'Pass', line }; }
      }

      if (tk.t === 'name' && this.peek(1) && this.peek(1).t === 'op' &&
          ['=', '+=', '-=', '*=', '/='].indexOf(this.peek(1).v) !== -1) {
        const name = tk.v;
        this.next();
        const op = this.next().v;
        const value = this.parseExpr();
        return { type: 'Assign', name, op, value, line };
      }

      return { type: 'ExprStmt', expr: this.parseExpr(), line };
    }

    /* --- expressions ------------------------------------------------- */

    parseExpr() { return this.parseOr(); }

    parseOr() {
      let left = this.parseAnd();
      while (this.is('kw', 'or')) {
        this.next();
        const right = this.parseAnd();
        left = { type: 'BoolOp', op: 'or', left, right, line: left.line };
      }
      return left;
    }

    parseAnd() {
      let left = this.parseNot();
      while (this.is('kw', 'and')) {
        this.next();
        const right = this.parseNot();
        left = { type: 'BoolOp', op: 'and', left, right, line: left.line };
      }
      return left;
    }

    parseNot() {
      if (this.is('kw', 'not')) {
        const tk = this.next();
        return { type: 'UnaryOp', op: 'not', operand: this.parseNot(), line: tk.line };
      }
      return this.parseComparison();
    }

    parseComparison() {
      let left = this.parseAdd();
      while (this.is('op') && ['==', '!=', '<', '>', '<=', '>='].indexOf(this.peek().v) !== -1) {
        const op = this.next().v;
        const right = this.parseAdd();
        left = { type: 'Compare', op, left, right, line: left.line };
      }
      return left;
    }

    parseAdd() {
      let left = this.parseMul();
      while (this.is('op') && (this.peek().v === '+' || this.peek().v === '-')) {
        const op = this.next().v;
        const right = this.parseMul();
        left = { type: 'BinOp', op, left, right, line: left.line };
      }
      return left;
    }

    parseMul() {
      let left = this.parseUnary();
      while (this.is('op') && ['*', '/', '//', '%'].indexOf(this.peek().v) !== -1) {
        const op = this.next().v;
        const right = this.parseUnary();
        left = { type: 'BinOp', op, left, right, line: left.line };
      }
      return left;
    }

    parseUnary() {
      if (this.is('op') && (this.peek().v === '-' || this.peek().v === '+')) {
        const tk = this.next();
        return { type: 'UnaryOp', op: tk.v, operand: this.parseUnary(), line: tk.line };
      }
      return this.parsePostfix();
    }

    parsePostfix() {
      let node = this.parsePrimary();
      for (;;) {
        if (this.is('op', '(')) {
          const line = this.next().line;
          const args = [];
          if (!this.is('op', ')')) {
            for (;;) {
              args.push(this.parseExpr());
              if (this.is('op', ',')) { this.next(); continue; }
              break;
            }
          }
          this.expect('op', ')', 'I expected ")" to close this call.');
          node = { type: 'Call', callee: node, args, line };
        } else if (this.is('op', '.')) {
          this.next();
          const name = this.expect('name', undefined, 'I expected a name after ".".').v;
          node = { type: 'Attribute', obj: node, name, line: node.line };
        } else {
          break;
        }
      }
      return node;
    }

    parsePrimary() {
      const tk = this.peek();

      if (tk.t === 'num') { this.next(); return { type: 'Const', value: tk.v, line: tk.line }; }
      if (tk.t === 'str') { this.next(); return { type: 'Const', value: tk.v, line: tk.line }; }

      if (tk.t === 'kw') {
        if (tk.v === 'True') { this.next(); return { type: 'Const', value: true, line: tk.line }; }
        if (tk.v === 'False') { this.next(); return { type: 'Const', value: false, line: tk.line }; }
        if (tk.v === 'None') { this.next(); return { type: 'Const', value: null, line: tk.line }; }
      }

      if (tk.t === 'name') { this.next(); return { type: 'Name', name: tk.v, line: tk.line }; }

      if (this.is('op', '(')) {
        this.next();
        const expr = this.parseExpr();
        this.expect('op', ')', 'I expected ")" here.');
        return expr;
      }

      throw new PyError('I got confused by ' + describe(tk) + ' here.', tk.line);
    }
  }

  function parseSource(src) {
    return new Parser(tokenize(src)).parseProgram();
  }

  /* ------------------------------------------------------------------ */
  /* Values and scope                                                    */
  /* ------------------------------------------------------------------ */

  class Env {
    constructor(parent) { this.vars = new Map(); this.parent = parent || null; }

    lookup(name) {
      let e = this;
      while (e) {
        if (e.vars.has(name)) return { found: true, value: e.vars.get(name) };
        e = e.parent;
      }
      return { found: false };
    }

    assign(name, value) {
      let e = this;
      while (e) {
        if (e.vars.has(name)) { e.vars.set(name, value); return; }
        e = e.parent;
      }
      this.vars.set(name, value);
    }

    set(name, value) { this.vars.set(name, value); }
  }

  function truthy(v) {
    if (v === null || v === undefined) return false;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') return v.length > 0;
    if (Array.isArray(v)) return v.length > 0;
    return true;
  }

  function sameValue(a, b) {
    if (a === null || a === undefined) return b === null || b === undefined;
    if (b === null || b === undefined) return false;
    if (typeof a !== typeof b) return false;
    return a === b;
  }

  function compareValues(a, b, line) {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
    throw new PyError('You can only compare two numbers or two pieces of text.', line);
  }

  function binop(op, a, b, line) {
    if (typeof a === 'string' || typeof b === 'string') {
      if (op === '+') return String(a) + String(b);
      throw new PyError('You cannot use "' + op + '" with text.', line);
    }
    if (typeof a !== 'number' || typeof b !== 'number') {
      throw new PyError('"' + op + '" needs two numbers.', line);
    }
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/':
        if (b === 0) throw new PyError('You cannot divide by zero.', line);
        return a / b;
      case '//':
        if (b === 0) throw new PyError('You cannot divide by zero.', line);
        return Math.floor(a / b);
      case '%':
        if (b === 0) throw new PyError('You cannot divide by zero.', line);
        return a % b;
    }
    throw new PyError('I do not know the operator "' + op + '".', line);
  }

  function formatValue(v) {
    if (v === null || v === undefined) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'number') {
      return Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000);
    }
    if (Array.isArray(v)) return '[' + v.map(formatValue).join(', ') + ']';
    return String(v);
  }

  /* ------------------------------------------------------------------ */
  /* Interpreter                                                         */
  /* ------------------------------------------------------------------ */

  const BREAK = { signal: 'break' };
  const CONTINUE = { signal: 'continue' };

  class ReturnSignal {
    constructor(value) { this.value = value; }
  }

  const BUILTIN_NAMES = new Set([
    'print', 'range', 'move', 'mine', 'unload', 'wait',
    'can_mine', 'get_entity', 'get_pos_x', 'get_pos_y',
    'get_cargo', 'get_capacity'
  ]);

  function bump(ctx, line) {
    ctx.steps++;
    if (ctx.steps > ctx.maxSteps) {
      throw new PyError('The drone did far too much work at once. Is a loop missing its end condition?', line);
    }
  }

  function* callBuiltin(name, args, ctx, line) {
    switch (name) {
      case 'print':
        ctx.host.print(args.map(formatValue).join(' '));
        return null;

      case 'range': {
        let start = 0;
        let stop = 0;
        let step = 1;
        if (args.length === 1) stop = args[0];
        else if (args.length === 2) { start = args[0]; stop = args[1]; }
        else if (args.length === 3) { start = args[0]; stop = args[1]; step = args[2]; }
        else throw new PyError('range() takes 1, 2 or 3 numbers.', line);
        [start, stop, step].forEach(function (v) {
          if (typeof v !== 'number') throw new PyError('range() needs numbers.', line);
        });
        if (step === 0) throw new PyError('range() cannot step by zero.', line);
        const out = [];
        for (let v = start; step > 0 ? v < stop : v > stop; v += step) {
          out.push(v);
          if (out.length > 10000) throw new PyError('range() is too big for this field.', line);
        }
        return out;
      }

      case 'can_mine':
      case 'get_entity':
      case 'get_pos_x':
      case 'get_pos_y':
      case 'get_cargo':
      case 'get_capacity':
        return ctx.host.query(name);

      case 'move':
      case 'mine':
      case 'unload':
      case 'wait': {
        try {
          ctx.host.action(name, args);
        } catch (e) {
          if (e instanceof PyError) throw e;
          throw new PyError(e && e.message ? e.message : 'The drone could not do that.', line);
        }
        if (ctx.onAction) ctx.onAction(name, line);
        ctx.steps++;
        yield;
        return null;
      }
    }
    throw new PyError('The drone does not know "' + name + '".', line);
  }

  function* callUserFunction(fn, args, ctx, line) {
    const node = fn.node;
    if (args.length !== node.params.length) {
      throw new PyError(node.name + '() wants ' + node.params.length + ' value(s) but got ' + args.length + '.', line);
    }
    if (ctx.depth > 40) {
      throw new PyError('Too many nested calls of ' + node.name + '().', line);
    }
    ctx.depth++;
    const scope = new Env(fn.closure);
    for (let i = 0; i < node.params.length; i++) scope.set(node.params[i], args[i]);
    try {
      yield* execBlock(node.body, scope, ctx);
    } catch (e) {
      if (e instanceof ReturnSignal) return e.value;
      throw e;
    } finally {
      ctx.depth--;
    }
    return null;
  }

  function* evalCall(node, env, ctx) {
    const args = [];
    for (let i = 0; i < node.args.length; i++) {
      args.push(yield* evalExpr(node.args[i], env, ctx));
    }

    if (node.callee.type !== 'Name') {
      throw new PyError('Only functions can be called like that.', node.line);
    }

    const name = node.callee.name;
    const found = env.lookup(name);
    if (found.found) {
      const fn = found.value;
      if (!fn || fn.__fn !== true) throw new PyError('"' + name + '" is not a function.', node.line);
      return yield* callUserFunction(fn, args, ctx, node.line);
    }

    if (BUILTIN_NAMES.has(name)) return yield* callBuiltin(name, args, ctx, node.line);

    throw new PyError('The drone does not know "' + name + '". Open the cheat sheet to see what it can do.', node.line);
  }

  function* evalExpr(node, env, ctx) {
    switch (node.type) {
      case 'Const':
        return node.value;

      case 'Name': {
        const found = env.lookup(node.name);
        if (!found.found) throw new PyError('"' + node.name + '" is not defined yet.', node.line);
        return found.value;
      }

      case 'Attribute': {
        const obj = yield* evalExpr(node.obj, env, ctx);
        if (obj && typeof obj === 'object' && node.name in obj) return obj[node.name];
        throw new PyError('There is no "' + node.name + '" here.', node.line);
      }

      case 'UnaryOp': {
        const v = yield* evalExpr(node.operand, env, ctx);
        if (node.op === 'not') return !truthy(v);
        if (typeof v !== 'number') throw new PyError('"' + node.op + '" needs a number.', node.line);
        return node.op === '-' ? -v : v;
      }

      case 'BoolOp': {
        const left = yield* evalExpr(node.left, env, ctx);
        if (node.op === 'and') {
          if (!truthy(left)) return left;
          return yield* evalExpr(node.right, env, ctx);
        }
        if (truthy(left)) return left;
        return yield* evalExpr(node.right, env, ctx);
      }

      case 'Compare': {
        const left = yield* evalExpr(node.left, env, ctx);
        const right = yield* evalExpr(node.right, env, ctx);
        if (node.op === '==') return sameValue(left, right);
        if (node.op === '!=') return !sameValue(left, right);
        const diff = compareValues(left, right, node.line);
        if (node.op === '<') return diff < 0;
        if (node.op === '>') return diff > 0;
        if (node.op === '<=') return diff <= 0;
        return diff >= 0;
      }

      case 'BinOp': {
        const left = yield* evalExpr(node.left, env, ctx);
        const right = yield* evalExpr(node.right, env, ctx);
        return binop(node.op, left, right, node.line);
      }

      case 'Call':
        return yield* evalCall(node, env, ctx);
    }
    throw new PyError('I could not understand this line.', node.line);
  }

  function* execBlock(stmts, env, ctx) {
    for (let i = 0; i < stmts.length; i++) yield* execStmt(stmts[i], env, ctx);
  }

  function* execStmt(node, env, ctx) {
    bump(ctx, node.line);

    switch (node.type) {
      case 'ExprStmt':
        yield* evalExpr(node.expr, env, ctx);
        return;

      case 'Assign': {
        let value = yield* evalExpr(node.value, env, ctx);
        if (node.op !== '=') {
          const current = env.lookup(node.name);
          if (!current.found) throw new PyError('"' + node.name + '" is not defined yet.', node.line);
          value = binop(node.op.charAt(0), current.value, value, node.line);
        }
        env.assign(node.name, value);
        return;
      }

      case 'If': {
        const cond = yield* evalExpr(node.cond, env, ctx);
        if (truthy(cond)) yield* execBlock(node.body, env, ctx);
        else if (node.orelse) yield* execBlock(node.orelse, env, ctx);
        return;
      }

      case 'While': {
        for (;;) {
          const cond = yield* evalExpr(node.cond, env, ctx);
          if (!truthy(cond)) break;
          bump(ctx, node.line);
          try {
            yield* execBlock(node.body, env, ctx);
          } catch (e) {
            if (e === BREAK) break;
            if (e === CONTINUE) continue;
            throw e;
          }
        }
        return;
      }

      case 'For': {
        const items = yield* evalExpr(node.iter, env, ctx);
        if (!Array.isArray(items)) throw new PyError('You can only loop over range(...).', node.line);
        for (let i = 0; i < items.length; i++) {
          bump(ctx, node.line);
          env.assign(node.name, items[i]);
          try {
            yield* execBlock(node.body, env, ctx);
          } catch (e) {
            if (e === BREAK) break;
            if (e === CONTINUE) continue;
            throw e;
          }
        }
        return;
      }

      case 'FunctionDef':
        env.assign(node.name, { __fn: true, node: node, closure: env });
        return;

      case 'Return': {
        const value = node.value ? yield* evalExpr(node.value, env, ctx) : null;
        throw new ReturnSignal(value);
      }

      case 'Break':
        throw BREAK;

      case 'Continue':
        throw CONTINUE;

      case 'Pass':
        return;
    }

    throw new PyError('I could not understand this line.', node.line);
  }

  /**
   * Run a program. Yields once per drone action so the caller can animate.
   * host: { print(text), query(name), action(name, args) }
   */
  function* runProgram(source, host, opts) {
    const ast = parseSource(source);
    const ctx = {
      host: host,
      steps: 0,
      maxSteps: (opts && opts.maxSteps) || 150000,
      depth: 0,
      onAction: (opts && opts.onAction) || null
    };

    const globals = new Env(null);
    globals.set('North', 'N');
    globals.set('South', 'S');
    globals.set('East', 'E');
    globals.set('West', 'W');
    globals.set('Entities', { Salvage: 'Salvage', Ship: 'Ship' });

    try {
      yield* execBlock(ast, globals, ctx);
    } catch (e) {
      if (e instanceof ReturnSignal) return;
      throw e;
    }
  }

  root.PyFarm = {
    tokenize: tokenize,
    parse: parseSource,
    runProgram: runProgram,
    PyError: PyError
  };
})(typeof window !== 'undefined' ? window : globalThis);

'use strict';

function fiefBody(t) {
  const cap = fiefCap(t);
  return (
    fiefEconBody(t) +
    '<p class="muted" style="font-size:13px">' +
    t.name +
    ' rules ' +
    landOf(t) +
    ' tiles of land, reaching ' +
    landReach(t) +
    ' (grows to ' +
    (t.T.reach + growCap(t)) +
    ' in peace; clear camps nearby to push further).</p><div class="lab">Your fief, ' +
    fiefIncome(t) +
    ' gold a day' +
    (Timed.of(t).has('turmoil') ? ' (halved while in turmoil)' : '') +
    (ruined(t) ? ' (nothing while it lies ruined)' : '') +
    '</div>' +
    '<p class="muted" style="font-size:13px">Garrison ' +
    t.gar +
    ' / ' +
    cap +
    ': hire, station and call up soldiers in the Garrison tab of the town.</p>' +
    estatesBody(t)
  );
}

function garrisonBody(t) {
  return new GarrisonView(t).render();
}

class GarrisonView {
  constructor(t) {
    this.town = t;
    this.mine = t.owner === 'player';
    this.capacity = this.mine ? fiefCap(t) : t.T.gar;
    this.defenders = siegeDefenders(t);
  }

  render() {
    return (
      this.summary() +
      this.status() +
      this.soldiers() +
      this.lords() +
      this.patrol() +
      (this.mine ? this.orders() : '')
    );
  }

  row(title, sub, acts, own) {
    return (
      '<div class="row"><div class="info"><strong>' +
      title +
      '</strong><small>' +
      sub +
      '</small></div>' +
      (own != null ? '<span class="own">' + own + '</span>' : '') +
      (acts ? '<div class="acts">' + acts + '</div>' : '') +
      '</div>'
    );
  }

  button(act, arg, label, why) {
    return (
      '<button class="btn sm" type="button" data-act="' +
      act +
      '" data-arg="' +
      arg +
      '"' +
      (why ? ' disabled title="' + why + '"' : '') +
      '>' +
      label +
      '</button>'
    );
  }

  groups(list) {
    return Object.entries(countsOf(list)).sort((a, b) => b[1] - a[1]);
  }

  label(s) {
    return '<div class="lab" style="margin-top:6px">' + s + '</div>';
  }

  summary() {
    const { town: t, capacity: cap, defenders: def } = this;
    const lv = siegeLv(t),
      wl = wallOf(t),
      fd = t.stock ? foodDays(t) : null;
    return (
      '<div class="loot-stats" style="margin-bottom:4px">' +
      [
        ['Garrison', t.gar + ' / ' + cap],
        [
          'Lords inside',
          def.lords.length +
            (def.lords.length ? ' (' + def.lords.reduce((a, l) => a + l.troops.length, 0) + ' soldiers)' : '')
        ],
        ['Defenders', def.list.length],
        ['Defence power', rating(def.list, lv)],
        ['Walls', WALL_N[wl]],
        ['Food', fd == null ? '—' : fd + ' days']
      ]
        .map(([n, v]) => '<span><b>' + n + '</b><span>' + v + '</span></span>')
        .join('') +
      '</div>' +
      '<p class="muted" style="font-size:13px">' +
      (wl
        ? WALL_N[wl] +
          ' make every defender fight as level ' +
          lv +
          "; a lord's siege takes " +
          CastlePlan.siegeDays(t) +
          ' days.'
        : "No walls: defenders fight as they are, and a lord's siege takes 2 days.") +
      (fd != null
        ? ' Its stores feed the garrison' +
          (def.lords.length ? " and the lords' soldiers" : '') +
          ' for about ' +
          fd +
          ' days under siege.'
        : '') +
      '</p>'
    );
  }

  status() {
    const { town: t, mine } = this;
    const notes = [
      besieged(t) &&
        '<span class="bad">Under siege' +
          (siegeLordsAt(t).length
            ? ' by ' +
              siegeLordsAt(t)
                .map(l => lordName(l))
                .join(' and ')
            : mySiege(t)
              ? ' by you'
              : '') +
          '.</span>',
      Timed.of(t).has('sacked') &&
        '<span class="bad">Sacked: the garrison is held at half until day ' +
          Timed.of(t).end('sacked') +
          '.</span>',
      Timed.of(t).has('turmoil') &&
        '<span class="gold">In turmoil after changing hands, until day ' +
          Timed.of(t).end('turmoil') +
          '.</span>',
      Scars.line(t) && '<span class="bad">' + Scars.line(t) + '</span>',
      !mine &&
        crimeAt(t) &&
        '<span class="bad">The guards want you for a crime here: ' +
          crimeAt(t).fine +
          ' gold, until day ' +
          crimeAt(t).until +
          '.</span>'
    ].filter(Boolean);
    return notes.length ? '<p style="font-size:14px">' + notes.join(' ') + '</p>' : '';
  }

  soldiers() {
    const { town: t, mine, capacity: cap } = this;
    const gl = garList(t);
    return (
      this.label(
        'On the walls, ' +
          t.gar +
          ' ' +
          t.races.map(r => RACES[r].n).join(' and ') +
          ' soldiers' +
          (mine ? '' : ' (' + (t.gar < cap ? 'refilling to ' + cap : 'full') + ')')
      ) +
      (gl.length
        ? this.groups(gl)
            .map(([k, n]) => {
              const s = ST[k];
              return this.row(
                s.n,
                'Tier ' +
                  s.tier +
                  ', ' +
                  s.hp +
                  ' hp, ' +
                  s.dmg +
                  ' damage' +
                  (s.range ? ', ranged' : '') +
                  '<br><span class="vs">' +
                  vsLine(s) +
                  '</span>',
                null,
                '×' + n
              );
            })
            .join('')
        : '<p class="muted">No one holds the walls.</p>')
    );
  }

  lords() {
    const { town: t, mine, defenders: def } = this;
    return (
      this.label('Lords inside') +
      (def.lords.length
        ? def.lords
            .map(l => {
              const tr = this.groups(l.troops);
              return this.row(
                lordName(l) + ', <span style="color:' + FACS[l.fac].col + '">' + FACS[l.fac].n + '</span>',
                l.troops.length +
                  ' soldiers: ' +
                  tr
                    .slice(0, 4)
                    .map(([k, n]) => n + ' ' + ST[k].n.toLowerCase())
                    .join(', ') +
                  (tr.length > 4 ? '…' : '') +
                  ', toward you ' +
                  relTag(relWith(l)),
                null,
                'power ' + l.power()
              );
            })
            .join('')
        : '<p class="muted">' +
          (mine
            ? 'None: your fief is held by its garrison alone.'
            : 'None. A lord of the ' +
              (FACS[t.owner] || { n: 'realm' }).n +
              ' resting here would go inside and defend it.') +
          '</p>')
    );
  }

  patrol() {
    const t = this.town,
      pt = patrolOf(t);
    return (
      this.label('Patrol') +
      (pt
        ? this.row(
            pt.troops.length + ' guards out on the land',
            'Back by day ' +
              pt.back +
              (pt.fight ? ', <span class="bad">fighting now</span>' : '') +
              ', ' +
              (d =>
                d < 1 ? 'by the gate' : d + (d === 1 ? ' tile ' : ' tiles ') + compass(pt.x - t.x, pt.y - t.y))(
                Math.round(Math.hypot(pt.x - t.x, pt.y - t.y) / TILE)
              ) +
              '. They rejoin the garrison when they return.',
            null,
            'power ' + pt.power()
          )
        : '<p class="muted">None out' +
          (t.gar < t.T.patrol.keep + t.T.patrol.size
            ? ': the garrison needs ' +
              (t.T.patrol.keep + t.T.patrol.size) +
              ' before it can spare ' +
              t.T.patrol.size +
              ' to ride the land.'
            : '; one rides out each day it can spare the soldiers.') +
          '</p>')
    );
  }

  orders() {
    const { town: t, capacity: cap } = this;
    const cu = ST[RACES[t.races[0]].melee].n.toLowerCase();
    return (
      this.label('Your soldiers here') +
      (() => {
        const v = Math.max(0, Math.min(Math.floor(t.vol || 0), Math.floor((t.pop || 0) - GUARD_FLOOR)));
        return this.row(
          'Hire guards',
          'A local volunteer joins the garrison and leaves the townsfolk (' +
            v +
            ' willing now; more come as ' +
            t.name +
            ' grows and prospers).',
          this.button(
            'fief-hire',
            '1',
            '+1 for 30g',
            P.gold < 30
              ? 'Not enough gold'
              : t.gar >= cap
                ? 'The garrison is full'
                : v < 1
                  ? 'No volunteers left'
                  : ''
          ) +
            this.button(
              'fief-hire',
              '5',
              '+5 for 150g',
              P.gold < 150
                ? 'Not enough gold'
                : t.gar + 5 > cap
                  ? 'No room for 5'
                  : v < 5
                    ? 'Only ' + v + ' volunteers'
                    : ''
            )
        );
      })() +
      Object.keys(P.troops)
        .filter(k => P.troops[k] > 0)
        .map(k =>
          this.row(
            'Station ' + ST[k].n.toLowerCase() + 's',
            'You have ' + P.troops[k] + '. Each one adds 1 to the garrison.',
            this.button('fief-station', k + ':1', 'Station 1', t.gar >= cap ? 'The garrison is full' : '') +
              this.button(
                'fief-station',
                k + ':5',
                'Station 5',
                P.troops[k] < 5 ? 'You have fewer than 5' : t.gar + 5 > cap ? 'No room for 5' : ''
              )
          )
        )
        .join('') +
      this.row(
        'Call up a garrison soldier',
        'Takes ' + an(cu) + ' into your party.',
        this.button(
          'fief-callup',
          '1',
          'Take 1',
          t.gar <= 1 ? 'The walls need someone' : partySize() >= partyCap() ? 'Your band is full' : ''
        )
      )
    );
  }
}

function fiefAct(a, arg, t) {
  if (!a.startsWith('fief-')) return false;
  if (t.owner !== 'player') return true;
  if (a === 'fief-hire') {
    const n = +arg;
    if (garrisons.canHire(t, n)) {
      const k = garrisons.hire(t, n);
      if (k < n) log('Only ' + k + ' of the people of ' + t.name + ' will take up arms.', 'bad');
    }
  } else if (a === 'fief-station') {
    const [k, ns] = String(arg).split(':'),
      n = garrisons.station(t, k, +ns);
    if (n > 0)
      log(n + ' ' + ST[k].n.toLowerCase() + (n > 1 ? 's' : '') + ' join the garrison of ' + t.name + '.');
  }

  // a new estate is placed by hand on the map; an upgrade or the walls start at once
  else if (a === 'fief-build') {
    if (ESTATES[arg] && !bldLv(t, arg) && !lotAt(t, arg)) {
      const c = bldCost(arg, 1);
      if (
        !t.work &&
        bldCap(t, arg) &&
        needsMet(t, arg) &&
        P.gold >= c &&
        !matsLacking(t, ESTATE_MAT(arg, 1)).length
      )
        startPlace(t, arg);
    } else buildAct(t, arg);
  } else if (a === 'fief-house') {
    if (!t.work && P.gold >= HOUSE_COST.gold && !matsLacking(t, HOUSE_COST.mats).length) startPlace(t, 'house');
  } else if (a === 'fief-demolish') {
    demolish(
      t,
      arg === 'house' ? (t.lots || []).filter(l => l.k === 'house' && !yardLot(l) && l.st === 'built').pop() : lotAt(t, arg)
    );
  } else if (fiefEconAct(a, arg, t)) return true;
  else if (a === 'fief-callup') garrisons.callup(t);
  return true;
}

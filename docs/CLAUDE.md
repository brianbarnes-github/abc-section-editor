# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This directory contains ABC notation music files. ABC is a text-based music notation format used for transcribing and sharing musical scores, particularly for folk and traditional music.

## File Structure

The repository currently contains drum transcriptions in ABC notation format:
- `7_TheWay_V413.abc` - Drum transcription for "The Way" (4:13 duration)
- `7_TheWorstIsYettoCome _V352.abc` - Drum transcription for "The Worst Is Yet to Come" (3:52 duration)

## ABC Notation Format

ABC files in this repository follow the ABC 2.1 standard and contain:
- Header fields (X: reference number, T: title, L: default note length, Q: tempo, K: key, M: meter)
- Music notation using letters for notes, symbols for accidentals, and various notations for rhythm and dynamics
- Comments marked with `%`
- Dynamics markings like `+ff+`, `+fff+`, `+mf+`
- Chord notation using brackets `[...]`
- Bar markers and timing comments

## Working with ABC Files

When modifying ABC files:
- Preserve the exact formatting and structure
- Maintain proper ABC notation syntax
- Keep timing and bar markers aligned
- Preserve header metadata fields

Common ABC notation elements:
- Notes: A-G (uppercase for lower octave, lowercase for higher)
- Sharps: `^` before note (e.g., `^G`)
- Flats: `_` before note
- Naturals: `=` before note
- Rests: `z` with optional duration
- Note lengths: numbers after notes (e.g., `/2` for half, `//` for 16th note)
- Chords: Notes within brackets `[E//G//]`

## Tools and Commands

Since this is an ABC notation project, typical operations might include:
- Converting ABC to MIDI or other formats (requires abc2midi or similar tools)
- Playing ABC files (requires timidity or abc2midi + a MIDI player)
- Editing sections or measures within the ABC notation
- Extracting specific parts or instruments from multi-part scores

Note: No build, test, or lint commands are currently configured for this ABC notation repository.
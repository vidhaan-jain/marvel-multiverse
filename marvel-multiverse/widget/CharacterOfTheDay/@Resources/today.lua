-- Character of the day widget. Reads widget\schedule.txt from your project (made by
-- npm run dev / npm run widget) and shows the pictures in public\images\looks\<id>\.

local PICTURE_SECONDS = 8   -- how long each picture stays before the next one
local LOOK_EVERY = 20       -- how often (seconds) to look for new pictures

function Initialize()
  project = SKIN:GetVariable('ProjectPath')
  shown, current, tick, pic = nil, nil, 0, 1
end

local function set(k, v) SKIN:Bang('!SetVariable', k, v or '') end
local function show(m, yes) SKIN:Bang(yes and '!ShowMeter' or '!HideMeter', m) end

local function find(date)
  local f = io.open(project .. '\\widget\\schedule.txt', 'r')
  if not f then return nil end
  local hit
  for line in f:lines() do
    if line:sub(1, 10) == date then
      local _, id, name, uni, colour, text = line:match('^([^|]*)|([^|]*)|([^|]*)|([^|]*)|([^|]*)|(.*)$')
      hit = { id = id, name = name, uni = uni, colour = colour, text = text }
      break
    end
  end
  f:close()
  return hit
end

local function initials(name)
  local s = ''
  for w in name:gmatch('%w+') do
    s = s .. w:sub(1, 1):upper()
    if #s == 2 then break end
  end
  return s
end

local function folder()
  return project .. '\\public\\images\\looks\\' .. (current and current.id or '') .. '\\'
end

local function load()
  shown = os.date('%Y-%m-%d')
  current = find(shown)
  set('DateText', os.date('%a %d %b'))
  if not current then
    set('Name', 'Nothing for today')
    set('Line', 'Run  npm run widget  in your project folder to make the list again.')
    set('UniName', ''); set('Initials', '?'); set('Hint', ''); set('Uni', '8B2E1F')
    return
  end
  set('Name', current.name)
  set('UniName', current.uni)
  set('Uni', current.colour)
  set('Line', current.text)
  set('Initials', initials(current.name))
  set('Hint', 'No pictures yet. Click to add some on the website.')
  pic = 1
  SKIN:Bang('!SetOption', 'mFolder', 'Path', folder())
  SKIN:Bang('!CommandMeasure', 'mFolder', 'Update')
end

function Update()
  if os.date('%Y-%m-%d') ~= shown then load() end
  tick = tick + 1
  if tick % LOOK_EVERY == 0 then SKIN:Bang('!CommandMeasure', 'mFolder', 'Update') end

  local count = math.floor(SKIN:GetMeasure('mCount'):GetValue() or 0)
  local path = ''
  if current and count > 0 then
    if tick % PICTURE_SECONDS == 0 then pic = pic + 1 end
    if pic > count then pic = 1 end
    SKIN:Bang('!SetOption', 'mPic', 'Index', pic)
    SKIN:Bang('!UpdateMeasure', 'mPic')
    path = SKIN:GetMeasure('mPic'):GetStringValue() or ''
  end
  local has = path:lower():match('%.%a+$') ~= nil
  set('Pic', has and path or '')
  set('Counter', count > 1 and (pic .. ' / ' .. count) or '')
  show('Photo', has); show('PhotoMask', has); show('PhotoCounter', has and count > 1)
  show('Placeholder', not has); show('PlaceholderInitials', not has); show('PlaceholderHint', not has)
  SKIN:Bang('!UpdateMeter', '*')
  SKIN:Bang('!Redraw')
  return 0
end

-- page = 'today' or 'entry'
function Open(page)
  local where = 'today'
  if page == 'entry' and current then where = 'glossary/' .. current.id end
  SKIN:Bang('["' .. project .. '\\widget\\open-site.cmd" "' .. where .. '"]')
end

function OpenFolder()
  SKIN:Bang('["' .. folder() .. '"]')
end

function Reload()
  shown = nil
  Update()
end

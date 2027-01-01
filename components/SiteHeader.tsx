'use client';

import { useState, type MouseEvent } from 'react';
import Link from '@/components/NavLink';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import { NAV, type NavItem } from '@/lib/site';
import { palette } from '@/lib/palette';
import Brand from './Brand';

function DesktopItem({ item }: { item: NavItem }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  if (!item.children) {
    return (
      <Button component={Link} href={item.href} color="inherit" sx={{ whiteSpace: 'nowrap' }}>
        {item.label}
      </Button>
    );
  }

  const open = Boolean(anchor);
  return (
    <>
      <Button
        color="inherit"
        onClick={(e: MouseEvent<HTMLElement>) => setAnchor(e.currentTarget)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? `menu-${item.label}` : undefined}
        endIcon={<ExpandMore />}
        sx={{ whiteSpace: 'nowrap' }}
      >
        {item.label}
      </Button>
      <Menu
        id={`menu-${item.label}`}
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { bgcolor: palette.navySurface, color: palette.cream, mt: 1 } } }}
      >
        {item.children.map(child => (
          <MenuItem key={child.href} component={Link} href={child.href} onClick={() => setAnchor(null)}>
            {child.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

function MobileItem({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);

  if (!item.children) {
    return (
      <ListItemButton component={Link} href={item.href} onClick={onNavigate}>
        <ListItemText primary={item.label} />
      </ListItemButton>
    );
  }

  return (
    <>
      <ListItemButton onClick={() => setOpen(v => !v)} aria-expanded={open}>
        <ListItemText primary={item.label} />
        {open ? <ExpandLess /> : <ExpandMore />}
      </ListItemButton>
      <Collapse in={open} timeout="auto" unmountOnExit>
        <List disablePadding>
          {item.children.map(child => (
            <ListItemButton key={child.href} component={Link} href={child.href} onClick={onNavigate} sx={{ pl: 4 }}>
              <ListItemText primary={child.label} />
            </ListItemButton>
          ))}
        </List>
      </Collapse>
    </>
  );
}

export default function SiteHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <AppBar position="sticky">
      <Toolbar sx={{ gap: 2, minHeight: { xs: 64, md: 76 } }}>
        <Brand />
        <Box component="nav" aria-label="Main navigation" sx={{ display: { xs: 'none', xl: 'flex' }, gap: 0.5, ml: 'auto', alignItems: 'center' }}>
          {NAV.map(item => (
            <DesktopItem key={item.label} item={item} />
          ))}
        </Box>
        <Button
          component={Link}
          href="/events/pray-and-work"
          variant="contained"
          color="secondary"
          sx={{ display: { xs: 'none', md: 'inline-flex' }, ml: { xl: 1 }, whiteSpace: 'nowrap' }}
        >
          Join Pray &amp; Work!
        </Button>
        <IconButton
          color="inherit"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
          aria-controls="mobile-navigation"
          aria-expanded={drawerOpen}
          sx={{ ml: 'auto', display: { xs: 'inline-flex', xl: 'none' } }}
        >
          <MenuIcon />
        </IconButton>
      </Toolbar>

      <Drawer
        id="mobile-navigation"
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        slotProps={{ paper: { sx: { width: { xs: '86%', sm: 360 }, bgcolor: palette.navy, color: palette.cream } } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2 }}>
          <Brand />
          <IconButton color="inherit" onClick={() => setDrawerOpen(false)} aria-label="Close navigation menu">
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider sx={{ borderColor: 'rgba(216,182,108,0.28)' }} />
        <List component="nav" aria-label="Mobile navigation">
          {NAV.map(item => (
            <MobileItem key={item.label} item={item} onNavigate={() => setDrawerOpen(false)} />
          ))}
        </List>
      </Drawer>
    </AppBar>
  );
}
